import React, { useEffect, useState } from "react";
import { View, Text, Image, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";

const CLIENT_ID = "NQXLLSQXvlswumSJlWQ07SOdp4OQbKolPgboSIjZl1O7KW2OiP";
const CLIENT_SECRET = "sy9x8wyXspGANNnl4gLARyubAXjavdBq1RZhQxGn";

export default function AnimalDetails() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [animal, setAnimal] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnimalDetails();
  }, []);

  const fetchAnimalDetails = async () => {
    try {
      const tokenResponse = await fetch("https://api.petfinder.com/v2/oauth2/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `grant_type=client_credentials&client_id=${CLIENT_ID}&client_secret=${CLIENT_SECRET}`,
      });
      const tokenData = await tokenResponse.json();

      const response = await fetch(`https://api.petfinder.com/v2/animals/${id}`, {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });

      const data = await response.json();
      setAnimal(data.animal);
    } catch (error) {
      console.error("Erro ao buscar detalhes:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
      </View>
    );
  }

  if (!animal) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Animal não encontrado.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* 🔙 Botão de Voltar */}
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={24} color="#4CAF50" />
        <Text style={styles.backText}>Voltar</Text>
      </TouchableOpacity>

      {/* 🐶 Imagem principal */}
      <Image
        source={{ uri: animal.photos?.[0]?.large || "https://place-puppy.com/400x400" }}
        style={styles.image}
      />

      {/* 📝 Informações */}
      <View style={styles.infoContainer}>
        <Text style={styles.name}>{animal.name}</Text>
        <Text style={styles.details}>
          {animal.age} • {animal.gender} • {animal.size}
        </Text>

        <Text style={styles.location}>
          {animal.contact?.address?.city && animal.contact?.address?.state
            ? `${animal.contact.address.city} - ${animal.contact.address.state}`
            : "Localização não disponível"}
        </Text>

        {animal.description ? (
          <Text style={styles.description}>{animal.description}</Text>
        ) : (
          <Text style={styles.description}>Sem descrição disponível.</Text>
        )}

        {/* 📞 Contato */}
        <View style={styles.contactBox}>
          <Text style={styles.contactTitle}>Contato para adoção</Text>
          {animal.contact?.email && <Text style={styles.contactText}>📧 {animal.contact.email}</Text>}
          {animal.contact?.phone && <Text style={styles.contactText}>📞 {animal.contact.phone}</Text>}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF8F0" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
  },
  backText: { color: "#4CAF50", fontSize: 16, marginLeft: 5 },
  image: { width: "100%", height: 300, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  infoContainer: { padding: 15 },
  name: { fontSize: 24, fontWeight: "bold", color: "#333" },
  details: { fontSize: 16, color: "#666", marginVertical: 4 },
  location: { fontSize: 15, color: "#4CAF50", marginBottom: 10 },
  description: { fontSize: 15, color: "#444", lineHeight: 20, marginBottom: 15 },
  contactBox: {
    backgroundColor: "#E8F5E9",
    padding: 15,
    borderRadius: 12,
  },
  contactTitle: { fontWeight: "bold", color: "#2E7D32", marginBottom: 8 },
  contactText: { fontSize: 15, color: "#333" },
});
