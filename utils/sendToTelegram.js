import axios from "axios";

const CHAT_ID = 993778683;
const BOT_TOKEN = "8581350221:AAFPHWD-7dw9ftJHvWkwOGAgdMA-ATOmDFA"


export default function SendToTelegram(text) {
    const URL = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage?chat_id=${CHAT_ID}&text=${text}`;
    axios.get(URL);
}