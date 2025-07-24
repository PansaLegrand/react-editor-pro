
import ReactVideoEditor from "@/components/reactvideoeditor/react-video-editor";
import { SidebarProvider } from "@/components/ui/sidebar";

export default function Home() {
  const PROJECT_ID = "DEFAULT_RVE_PROJECT";

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "350px",
        } as React.CSSProperties
      }
    >
      {" "}
      <ReactVideoEditor projectId={PROJECT_ID} />
    </SidebarProvider>
  );
}
