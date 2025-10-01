import { renderHook, act } from "@testing-library/react";
import { useAutosave } from "../../app/reactvideoeditor/pro/hooks/use-autosave";
import {
  saveEditorState,
  loadEditorState,
} from "../../app/reactvideoeditor/pro/utils/general/indexdb-helper";

// Mock the indexdb helper functions
jest.mock("../../app/reactvideoeditor/pro/utils/general/indexdb-helper", () => ({
  saveEditorState: jest.fn(),
  loadEditorState: jest.fn(),
}));

describe("useAutosave", () => {
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();
  });

  afterEach(() => {
    jest.useRealTimers();
    consoleErrorSpy.mockRestore();
  });

  it("should auto-load existing saved state on mount", async () => {
    const mockState = { overlays: [], aspectRatio: "16:9" };
    const onLoad = jest.fn();
    (loadEditorState as jest.Mock).mockResolvedValue(mockState);

    renderHook(() => useAutosave("test-project", {}, { onLoad }));

    // Wait for the effect to run
    await act(async () => {});

    expect(loadEditorState).toHaveBeenCalledWith("test-project");
    expect(onLoad).toHaveBeenCalledWith(mockState);
  });

  it("should not auto-load multiple times", async () => {
    const mockState = { overlays: [], aspectRatio: "16:9" };
    const onLoad = jest.fn();
    (loadEditorState as jest.Mock).mockResolvedValue(mockState);

    const { rerender } = renderHook(() =>
      useAutosave("test-project", {}, { onLoad })
    );

    // Wait for the first effect to run
    await act(async () => {});

    expect(loadEditorState).toHaveBeenCalledTimes(1);
    expect(onLoad).toHaveBeenCalledTimes(1);

    // Rerender should not trigger another load
    rerender();
    await act(async () => {});

    expect(loadEditorState).toHaveBeenCalledTimes(1);
    expect(onLoad).toHaveBeenCalledTimes(1);
  });

  it("should handle case when onLoad is not provided but saved state exists", async () => {
    const mockState = { overlays: [], aspectRatio: "16:9" };
    (loadEditorState as jest.Mock).mockResolvedValue(mockState);

    renderHook(() => useAutosave("test-project", {}));

    // Wait for the effect to run
    await act(async () => {});

    expect(loadEditorState).toHaveBeenCalledWith("test-project");
    // Should not throw error even though onLoad is not provided
  });

  it("should handle errors when auto-loading state", async () => {
    const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();
    const onLoad = jest.fn();
    (loadEditorState as jest.Mock).mockRejectedValue(new Error("Load failed"));

    renderHook(() => useAutosave("test-project", {}, { onLoad }));

    // Wait for the effect to run
    await act(async () => {});

    expect(loadEditorState).toHaveBeenCalledWith("test-project");
    expect(onLoad).not.toHaveBeenCalled();
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      "[Autosave] Failed to auto-load state:",
      expect.any(Error)
    );

    consoleErrorSpy.mockRestore();
  });

  it("should cleanup interval timer on unmount", async () => {
    const state = { data: "test" };
    const { unmount } = renderHook(() =>
      useAutosave("test-project", state, { interval: 1000 })
    );

    // Fast forward 1 second
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });

    expect(saveEditorState).toHaveBeenCalledTimes(1);

    // Unmount the hook
    unmount();

    // Fast forward another second
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });

    // Should not save after unmount
    expect(saveEditorState).toHaveBeenCalledTimes(1);
  });

  it("should autosave state at specified intervals when state changes", async () => {
    const initialState = { data: "initial" };
    const onSave = jest.fn();

    const { rerender } = renderHook(
      ({ state }) =>
        useAutosave("test-project", state, { interval: 1000, onSave }),
      { initialProps: { state: initialState } }
    );

    // Initial save should not happen immediately
    expect(saveEditorState).not.toHaveBeenCalled();

    // Fast forward 1 second
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });

    expect(saveEditorState).toHaveBeenCalledWith("test-project", initialState);
    expect(onSave).toHaveBeenCalled();

    // Update state
    const newState = { data: "updated" };
    rerender({ state: newState });

    // Reset mock counts
    (saveEditorState as jest.Mock).mockClear();
    onSave.mockClear();

    // Fast forward another second
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });

    expect(saveEditorState).toHaveBeenCalledWith("test-project", newState);
    expect(onSave).toHaveBeenCalled();
  });

  it("should not autosave if state has not changed", async () => {
    const state = { data: "test" };
    const onSave = jest.fn();

    renderHook(() =>
      useAutosave("test-project", state, { interval: 1000, onSave })
    );

    // Fast forward 1 second
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });

    expect(saveEditorState).toHaveBeenCalledTimes(1);

    // Fast forward another second without state change
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });

    // Should not save again as state hasn't changed
    expect(saveEditorState).toHaveBeenCalledTimes(1);
  });

  it("should handle manual save and load operations", async () => {
    const state = { data: "test" };
    const savedState = { data: "saved" };
    const onLoad = jest.fn();

    (saveEditorState as jest.Mock).mockResolvedValue(true);
    (loadEditorState as jest.Mock).mockResolvedValue(savedState);

    const { result } = renderHook(() =>
      useAutosave("test-project", state, { onLoad })
    );

    // Test manual save
    await act(async () => {
      await result.current.saveState();
    });

    expect(saveEditorState).toHaveBeenCalledWith("test-project", state);

    // Test manual load
    await act(async () => {
      await result.current.loadState();
    });

    expect(loadEditorState).toHaveBeenCalledWith("test-project");
    expect(onLoad).toHaveBeenCalledWith(savedState);
  });

  it("should handle errors during save and load operations", async () => {
    const state = { data: "test" };
    const saveError = new Error("Save failed");
    const loadError = new Error("Load failed");

    (saveEditorState as jest.Mock).mockRejectedValue(saveError);
    (loadEditorState as jest.Mock).mockRejectedValue(loadError);

    const { result } = renderHook(() => useAutosave("test-project", state));

    // Clear any console errors from setup
    consoleErrorSpy.mockClear();

    // Test manual save error
    await act(async () => {
      const success = await result.current.saveState();
      expect(success).toBe(false);
    });

    // Test manual load error
    await act(async () => {
      const loadedState = await result.current.loadState();
      expect(loadedState).toBeNull();
    });

    // Verify error messages
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      "[Autosave] Manual save failed:",
      saveError
    );
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      "[Autosave] Manual load failed:",
      loadError
    );
    expect(consoleErrorSpy).toHaveBeenCalledTimes(3);
  });

  it("should not start autosave if projectId is not provided", async () => {
    renderHook(() => useAutosave("", { data: "test" }, { interval: 1000 }));

    await act(async () => {
      jest.advanceTimersByTime(2000);
    });

    expect(saveEditorState).not.toHaveBeenCalled();
  });
});
