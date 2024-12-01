"use server";
import { initializeApp } from "firebase/app";
import { addDoc, collection, getFirestore } from "@firebase/firestore";
import _truncate from "lodash/truncate";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

const firebaseConfig = {
  apiKey: "AIzaSyB6cerF1LO9Sio12x5oOt4PEe-zG7qek6g",
  authDomain: "uyu-report-policies.firebaseapp.com",
  projectId: "uyu-report-policies",
  storageBucket: "uyu-report-policies.firebasestorage.app",
  messagingSenderId: "146583803179",
  appId: "1:146583803179:web:c704f21a4dbb1baab0616e",
  measurementId: "G-3D43ZZT3SP",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export async function saveReport(data: {
  reason: string;
  url: string;
  projectId: number;
}) {
  try {
    // Kiểm tra nếu data không tồn tại hoặc không đúng định dạng
    if (!data || !data.reason || !data.url || !data.projectId) {
      throw new Error("Invalid data format");
    }

    const time = new Date().toISOString();
    const reason = _truncate(data.reason, { length: 3000 });

    // Chỉ lưu message, thời gian và url vào Firestore, collection "violationReports"
    const { url, projectId } = data;
    await addDoc(collection(db, "violationReports"), {
      projectId,
      reason,
      time,
      url,
    });
  } catch (error) {
    console.error("Error while send report: " + error);
  }
}
