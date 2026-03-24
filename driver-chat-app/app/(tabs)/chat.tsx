import {
  View,
  TextInput,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Text,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import { useEffect, useState } from "react";
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "../../src/firebase/config";
import MessageBubble from "../../src/components/MessageBubble";
import { Message } from "../../src/types/message";
export default function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [senderType, setSenderType] = useState<"driver" | "user">("driver");

  useEffect(() => {
    const q = query(collection(db, "messages"), orderBy("createdAt"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs: Message[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<Message, "id">),
      }));
      setMessages(msgs);
    });

    return unsubscribe;
  }, []);

  const containsPhoneNumber = (text: string): boolean => {
    if (!text) return false;

    // quick check for plain digit sequences that look like phone numbers
    const normalizedForDigits = text.replace(/[\s()\-\.]/g, "");
    if (/\+?\d{7,15}/.test(normalizedForDigits)) return true;

    const lower = text.toLowerCase();

    // map common English number words to digits
    const engMap: Record<string, string> = {
      zero: "0",
      one: "1",
      two: "2",
      three: "3",
      four: "4",
      five: "5",
      six: "6",
      seven: "7",
      eight: "8",
      nine: "9",
      ten: "10",
    };

    // some common Sinhala words (script and common transliterations)
    const sinhalaMap: Record<string, string> = {
      "එක": "1",
      eka: "1",
      "දෙක": "2",
      deka: "2",
      "තුන": "3",
      tuna: "3",
      "හතර": "4",
      hathara: "4",
      "පහ": "5",
      paha: "5",
      "හය": "6",
      haya: "6",
      "හත": "7",
      hatha: "7",
      "අට": "8",
      ata: "8",
      "නවය": "9",
      navaya: "9",
      nava: "9",
      "දහය": "10",
      daha: "10",
      shunya: "0",
      "ශූන්‍ය": "0",
    };

    let transformed = lower;

    // replace English number words
    for (const k in engMap) {
      transformed = transformed.replace(new RegExp("\\b" + k + "\\b", "g"), engMap[k]);
    }

    // replace Sinhala words / transliterations
    for (const k in sinhalaMap) {
      transformed = transformed.replace(new RegExp("\\b" + k + "\\b", "g"), sinhalaMap[k]);
    }

    // common leet/obfuscation char substitutions
    const leetMap: Record<string, string> = {
      o: "0",
      O: "0",
      i: "1",
      I: "1",
      l: "1",
      L: "1",
      s: "5",
      S: "5",
      b: "8",
      B: "8",
      z: "2",
      Z: "2",
      g: "9",
      G: "9",
      t: "7",
      T: "7",
      a: "4",
      A: "4",
      e: "3",
      E: "3",
    };

    transformed = transformed.replace(/./g, (ch) => {
      // preserve letters/digits/symbols but apply leet substitutions when available
      return leetMap[ch] ?? ch;
    });

    // telephone keypad mapping for remaining letters (abc->2, def->3, ...)
    const keypadMap: Record<string, string> = {
      a: "2",
      b: "2",
      c: "2",
      d: "3",
      e: "3",
      f: "3",
      g: "4",
      h: "4",
      i: "4",
      j: "5",
      k: "5",
      l: "5",
      m: "6",
      n: "6",
      o: "6",
      p: "7",
      q: "7",
      r: "7",
      s: "7",
      t: "8",
      u: "8",
      v: "8",
      w: "9",
      x: "9",
      y: "9",
      z: "9",
    };

    transformed = transformed.replace(/[a-z]/g, (ch) => keypadMap[ch] ?? ch);

    // remove all non-digit and non-plus characters
    const digitsOnlyFinal = transformed.replace(/[^0-9+]/g, "");

    // treat long contiguous digit sequences as phone numbers
    if (/\d{7,15}/.test(digitsOnlyFinal)) return true;

    return false;
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    if (containsPhoneNumber(input)) {
      alert("Sharing phone numbers is not allowed.");
      return;
    }

    await addDoc(collection(db, "messages"), {
      text: input,
      sender: senderType,
      createdAt: new Date(),
    });

    setInput("");
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0}
    >
      <View style={styles.inner}>
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <MessageBubble text={item.text} sender={item.sender} />
          )}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
        />

        <View style={styles.inputContainer}>
          <TouchableOpacity
            style={[
              styles.senderToggle,
              senderType === "driver" ? styles.senderDriver : styles.senderUser,
            ]}
            onPress={() => setSenderType((s) => (s === "driver" ? "user" : "driver"))}
          >
            <Text style={[styles.senderToggleText, senderType === "driver" ? styles.textDriver : styles.textUser]}>
              {senderType === "driver" ? "Driver" : "User"}
            </Text>
          </TouchableOpacity>

          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Type message..."
            style={styles.input}
          />
          <TouchableOpacity onPress={sendMessage}>
            <Text style={styles.send}>Send</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { flex: 1, backgroundColor: "#fff", padding: 10 },
  listContent: { flexGrow: 1, justifyContent: "flex-end" },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#ccc",
    padding: 10,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    padding: 10,
    borderRadius: 8,
  },
  send: {
    marginLeft: 10,
    color: "#007AFF",
    fontWeight: "bold",
  },
  senderToggle: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 8,
  },
  senderDriver: {
    backgroundColor: "#007AFF",
  },
  senderUser: {
    backgroundColor: "#E5E5EA",
  },
  senderToggleText: {
    fontSize: 13,
  },
  textDriver: {
    color: "#fff",
  },
  textUser: {
    color: "#000",
  },
});