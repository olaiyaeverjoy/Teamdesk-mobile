// Keep existing project links working after the board moved to the Tasks tab.
import { Redirect, useLocalSearchParams } from "expo-router";

export default function ProjectLink() {
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  return <Redirect href={{ pathname: "/tasks", params: { projectId } }} />;
}
