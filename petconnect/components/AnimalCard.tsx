import React from "react";
import { View, Text, TouchableOpacity, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useFavoritos } from "../context/FavoritosContext";

export default function AnimalCard({ animal }) {
  const router = useRouter();
  const { toggleFavorito, isFavorito } = useFavoritos();

  return (
    <TouchableOpacity
      onPress={() => router.push(`/detalhes/${animal.id}`)}
      className="bg-white p-4 rounded-2xl m-2 shadow"
    >
      <Image
        source={{ uri: animal.photos?.[0]?.medium || "https://place-puppy.com/200x200" }}
        style={{ width: "100%", height: 150, borderRadius: 12, marginBottom: 8 }}
      />

      <Text className="text-lg font-bold">{animal.name}</Text>
      <Text>{animal.contact?.address?.city}, {animal.contact?.address?.state}</Text>

      <TouchableOpacity
        onPress={() => toggleFavorito(animal)}
        style={{ marginTop: 8, alignSelf: "flex-start", flexDirection: "row", alignItems: "center" }}
      >
        <Ionicons
          name={isFavorito(animal.id) ? "heart" : "heart-outline"}
          size={24}
          color={isFavorito(animal.id) ? "red" : "#777"}
        />
        <Text style={{ marginLeft: 6, color: isFavorito(animal.id) ? "red" : "#777" }}>
          {isFavorito(animal.id) ? "Favorito" : "Favoritar"}
        </Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
}
