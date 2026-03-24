import { View, Text, StyleSheet } from "react-native";

interface Props {
  text: string;
  sender: "driver" | "user";
}

export default function MessageBubble({ text, sender }: Props) {
  const isDriver = sender === "driver";

  return (
    <View
      style={[
        styles.container,
        isDriver ? styles.driver : styles.user,
      ]}
    >
      <Text style={[styles.text, isDriver ? styles.textDriver : styles.textUser]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 10,
    marginVertical: 5,
    borderRadius: 10,
    maxWidth: "70%",
  },
  driver: {
    alignSelf: "flex-end",
    backgroundColor: "#007AFF",
  },
  user: {
    alignSelf: "flex-start",
    backgroundColor: "#E5E5EA",
  },
  text: {
    fontSize: 15,
    lineHeight: 20,
  },
  textDriver: {
    color: "#fff",
  },
  textUser: {
    color: "#000",
  },
});