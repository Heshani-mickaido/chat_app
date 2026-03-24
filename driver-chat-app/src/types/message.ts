export interface Message {
  id: string;
  text: string;
  sender: "driver" | "user";
  createdAt: any;
}