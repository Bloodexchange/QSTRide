import { Platform } from "react-native";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
export async function share(name: string, body: string, mime: string) {
  if (Platform.OS === "web") {
    const href = URL.createObjectURL(new Blob([body], { type: mime }));
    const a = document.createElement("a");
    a.href = href;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
    return;
  }
  const f = new File(Paths.cache, name);
  f.create({ overwrite: true });
  f.write(body);
  try {
    if (!(await Sharing.isAvailableAsync()))
      throw Error("Sharing is unavailable on this device.");
    await Sharing.shareAsync(f.uri, { mimeType: mime });
  } finally {
    if (f.exists) f.delete();
  }
}
