import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import QRCode from "react-native-qrcode-svg";
import AsyncStorage from "@react-native-async-storage/async-storage";
import uuid from "react-native-uuid";
import { api } from "../utils/api";

export default function GuruHomeScreen() {
  const [namaGuru, setNamaGuru] = useState("");
  const [nidn, setNidn] = useState("");
  const [kelas, setKelas] = useState("");
  const [mapel, setMapel] = useState("");
  const [hari, setHari] = useState("");
  const [mingguKe, setMingguKe] = useState("");
  const [jamAwal, setJamAwal] = useState("");
  const [jamAkhir, setJamAkhir] = useState("");
  const [qrValue, setQrValue] = useState(null);

  useEffect(() => {
    const fetchGuruInfo = async () => {
      try {
        const storedNama = await AsyncStorage.getItem("nama");
        const storedNidn = await AsyncStorage.getItem("nidn");

        if (storedNama && storedNidn) {
          setNamaGuru(storedNama);
          setNidn(storedNidn);
        }
      } catch (error) {
        console.error("Gagal mengambil data guru:", error);
      }
    };

    fetchGuruInfo();
  }, []);

  const handleGenerateQR = async () => {
    if (
      kelas.trim() &&
      mapel.trim() &&
      hari.trim() &&
      mingguKe.trim() &&
      jamAwal.trim() &&
      jamAkhir.trim()
    ) {
      const qr_code_id = uuid.v4();
      const expired = new Date().getTime() + 1000 * 60 * 60;

      const data = {
        qr_code_id,
        nidn,
        nama: namaGuru,
        mapel,
        kelas,
        hari,
        minggu_ke: parseInt(mingguKe),
        jam_awal: jamAwal,
        jam_akhir: jamAkhir,
        expired,
      };

      try {
        const response = await api.post("/qr/generate", data);
        if (response.data && response.data.qrImage) {
          setQrValue(response.data.qrImage);
          Alert.alert("Berhasil", "QR Code berhasil dibuat dan disimpan.");
        } else {
          Alert.alert("Gagal", "QR Code tidak dikembalikan dari server.");
        }
      } catch (error) {
        console.error("QR generate error:", error.message);
        Alert.alert("Error", "Gagal membuat QR. Cek koneksi atau server.");
      }
    } else {
      Alert.alert("Peringatan", "Mohon lengkapi semua data terlebih dahulu.");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Generate QR Code Presensi</Text>

      <Text style={styles.readonlyInput}>NIDN: {nidn}</Text>
      <Text style={styles.readonlyInput}>Nama: {namaGuru}</Text>

      <TextInput
        style={styles.input}
        placeholder="Kelas (contoh: 9A)"
        value={kelas}
        onChangeText={setKelas}
      />

      <TextInput
        style={styles.input}
        placeholder="Mata Pelajaran"
        value={mapel}
        onChangeText={setMapel}
      />

      <TextInput
        style={styles.input}
        placeholder="Hari (misal: Senin)"
        value={hari}
        onChangeText={setHari}
      />

      <TextInput
        style={styles.input}
        placeholder="Minggu Ke"
        value={mingguKe}
        onChangeText={setMingguKe}
        keyboardType="numeric"
      />

      <TextInput
        style={styles.input}
        placeholder="Jam Pelajaran Awal (contoh: 08:00)"
        value={jamAwal}
        onChangeText={setJamAwal}
      />

      <TextInput
        style={styles.input}
        placeholder="Jam Pelajaran Akhir (contoh: 09:30)"
        value={jamAkhir}
        onChangeText={setJamAkhir}
      />

      <TouchableOpacity style={styles.button} onPress={handleGenerateQR}>
        <Text style={styles.buttonText}>Buat QR Code</Text>
      </TouchableOpacity>

      {qrValue && (
        <View style={styles.qrContainer}>
          <Text style={styles.qrText}>QR Code berhasil dibuat:</Text>
          <QRCode value={qrValue} size={220} />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#f0f4f7",
    flexGrow: 1,
    alignItems: "center",
  },
  header: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#2e7d32",
  },
  readonlyInput: {
    width: "100%",
    height: 40,
    fontSize: 16,
    color: "#444",
    marginBottom: 10,
  },
  input: {
    width: "100%",
    height: 50,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    paddingHorizontal: 15,
    marginBottom: 15,
    backgroundColor: "#fff",
  },
  button: {
    backgroundColor: "#2e7d32",
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  qrContainer: {
    marginTop: 30,
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff",
    borderRadius: 15,
    elevation: 4,
  },
  qrText: {
    fontSize: 16,
    marginBottom: 10,
  },
});