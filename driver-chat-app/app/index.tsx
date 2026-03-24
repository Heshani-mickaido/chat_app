import { View, Button } from "react-native";
import { router } from "expo-router";

export default function Home() {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Button
        title="Open Chat"
        onPress={() => router.push("/chat")}
      />
    </View>
  );
}