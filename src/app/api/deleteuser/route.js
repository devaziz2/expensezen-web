import { NextResponse } from "next/server";
import admin from "../../../../helpers/firebaseAdmin";

export async function POST(req) {
  try {
    const { uid } = await req.json();

    if (!uid) {
      return NextResponse.json({ error: "Missing UID" }, { status: 400 });
    }

    // Delete user from Authentication
    await admin.auth().deleteUser(uid);

    // Delete user document from Firestore
    await admin.firestore().collection("users").doc(uid).delete();

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Error deleting user:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
