import React, { useEffect, useState } from "react";
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";

export default function FavoritosScreen() {
  const router = useRouter();
  const [favorites, setFavorites] = useState([]);

  // Carrega os favoritos do AsyncStorage
  const loadFavorites = async () => {
    try {
      const favs = await AsyncStorage.getItem("favorites");
      if (favs) {
        setFavorites(JSON.parse(favs));
      }
    } catch (error) {
      console.error("Erro ao carregar favoritos:", error);
    }
  };

useFocusEffect(
  React.useCallback(() => {
    loadFavorites();
  }, [])
);
  // Desfavoritar animal
  const removeFavorite = async (animalId) => {
    const updated = favorites.filter((fav) => fav.id !== animalId);
    setFavorites(updated);
    await AsyncStorage.setItem("favorites", JSON.stringify(updated));
  };

  if (favorites.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.emptyText}>Nenhum animal favoritado ainda 🐾</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={favorites}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <TouchableOpacity
              onPress={() => router.push(`/details/${item.id}`)}
              style={{ flex: 1 }}
            >
              <Image
                source={{ uri: item.photos[0]?.medium || "https://place-puppy.com/200x200" }}
                style={styles.image}
              />
              <View style={styles.info}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.details}>
                  {item.age} • {item.gender}
                </Text>
                <Text style={styles.details}>
                  {item.contact?.address?.city && item.contact?.address?.state
                    ? `${item.contact.address.city} - ${item.contact.address.state}`
                    : "Localização não disponível"}
                </Text>
              </View>
            </TouchableOpacity>

            {/* Botão desfavoritar */}
            <TouchableOpacity
              onPress={() => removeFavorite(item.id)}
              style={{
                position: "absolute",
                top: 10,
                right: 10,
                backgroundColor: "rgba(255,255,255,0.8)",
                borderRadius: 20,
                padding: 4,
              }}
            >
              <Ionicons name="heart" size={24} color="red" />
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF8F0", padding: 10 },
  emptyText: { textAlign: "center", marginTop: 50, fontSize: 16, color: "#777" },
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 16,
    marginVertical: 5,
    elevation: 2,
    shadowOpacity: 0.1,
    shadowRadius: 5,
    paddingRight: 10,
  },
  image: {
    width: 100,
    height: 100,
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
  },
  info: { flex: 1, padding: 10, justifyContent: "space-between" },
  name: { fontSize: 16, fontWeight: "bold", color: "#333" },
  details: { fontSize: 14, color: "#777" },
});
