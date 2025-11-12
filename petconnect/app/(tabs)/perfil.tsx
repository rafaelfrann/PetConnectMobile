import React, { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

export default function Perfil() {
  const router = useRouter();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");

  // Carrega os dados salvos
  useEffect(() => {
    const loadUser = async () => {
      try {
        const savedNome = await AsyncStorage.getItem("nome");
        const savedEmail = await AsyncStorage.getItem("email");
        const savedTelefone = await AsyncStorage.getItem("telefone");

        if (savedNome) setNome(savedNome);
        if (savedEmail) setEmail(savedEmail);
        if (savedTelefone) setTelefone(savedTelefone);
      } catch (error) {
        console.error("Erro ao carregar dados do usuário:", error);
      }
    };

    loadUser();
  }, []);

  const handleSave = async () => {
    try {
      await AsyncStorage.setItem("nome", nome);
      await AsyncStorage.setItem("email", email);
      await AsyncStorage.setItem("telefone", telefone);

      Alert.alert("Sucesso", "Dados salvos com sucesso!");
    } catch (error) {
      console.error("Erro ao salvar dados:", error);
      Alert.alert("Erro", "Não foi possível salvar os dados");
    }
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.clear(); // limpa todos os dados
      router.replace("/login"); // redireciona para login
    } catch (error) {
      console.error("Erro ao sair:", error);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Perfil</Text>

      <Text style={styles.label}>Nome</Text>
      <TextInput style={styles.input} value={nome} onChangeText={setNome} placeholder="Seu nome" />

      <Text style={styles.label}>Email</Text>
      <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="Seu email" keyboardType="email-address" autoCapitalize="none" />

      <Text style={styles.label}>Telefone</Text>
      <TextInput style={styles.input} value={telefone} onChangeText={setTelefone} placeholder="Seu telefone" keyboardType="phone-pad" />

      <TouchableOpacity style={styles.button} onPress={handleSave}>
        <Text style={styles.buttonText}>Salvar</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.button, styles.logoutButton]} onPress={handleLogout}>
        <Text style={styles.buttonText}>Sair</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: "#FFF8F0",
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#4CAF50",
  },
  label: {
    alignSelf: "flex-start",
    marginLeft: 10,
    fontSize: 14,
    color: "#555",
    marginTop: 10,
  },
  input: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  button: {
    backgroundColor: "#4CAF50",
    padding: 15,
    borderRadius: 10,
    width: "100%",
    alignItems: "center",
    marginTop: 10,
  },
  logoutButton: {
    backgroundColor: "#f44336",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});
