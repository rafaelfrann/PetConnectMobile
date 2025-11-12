import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router"; // ✅ Import necessário

const CLIENT_ID = "NQXLLSQXvlswumSJlWQ07SOdp4OQbKolPgboSIjZl1O7KW2OiP";
const CLIENT_SECRET = "sy9x8wyXspGANNnl4gLARyubAXjavdBq1RZhQxGn";

export default function HomeScreen() {
  const router = useRouter(); // ✅ Roteador para navegação
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [favorites, setFavorites] = useState([]);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fetchAnimals();
  }, [type, age, gender]);

  const animateList = () => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  };

  const fetchAnimals = async () => {
    setLoading(true);
    try {
      const tokenResponse = await fetch(
        "https://api.petfinder.com/v2/oauth2/token",
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: `grant_type=client_credentials&client_id=${CLIENT_ID}&client_secret=${CLIENT_SECRET}`,
        }
      );
      const tokenData = await tokenResponse.json();

      const url = new URL("https://api.petfinder.com/v2/animals");
      if (type) url.searchParams.append("type", type);
      if (search) url.searchParams.append("name", search);
      if (age) url.searchParams.append("age", age);
      if (gender) url.searchParams.append("gender", gender);

      const response = await fetch(url.toString(), {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });
      const data = await response.json();
      setAnimals(data.animals || []);
      animateList();
    } catch (error) {
      console.error("Erro ao buscar animais:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async (animal) => {
    let updatedFavorites;
    if (favorites.some((fav) => fav.id === animal.id)) {
      updatedFavorites = favorites.filter((fav) => fav.id !== animal.id);
    } else {
      updatedFavorites = [...favorites, animal];
    }
    setFavorites(updatedFavorites);
    await AsyncStorage.setItem("favorites", JSON.stringify(updatedFavorites));
  };

  return (
    <View style={styles.container}>
      {/* 🎚️ Filtros */}
      <View style={styles.filtersContainer}>
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
          <Ionicons
            name="filter-outline"
            size={22}
            color="#4CAF50"
            style={{ marginRight: 6 }}
          />
          <Text style={styles.filterTitle}>Filtros</Text>
        </View>

        <TextInput
          style={styles.input}
          placeholder="Buscar por nome..."
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={fetchAnimals}
        />

        <View style={styles.filtersRow}>
          <View style={styles.filterBox}>
            <Text style={styles.label}>Tipo</Text>
            <Picker selectedValue={type} onValueChange={setType} style={styles.picker}>
              <Picker.Item label="Todos" value="" />
              <Picker.Item label="Cachorro" value="Dog" />
              <Picker.Item label="Gato" value="Cat" />
              <Picker.Item label="Coelho" value="Rabbit" />
            </Picker>
          </View>

          <View style={styles.filterBox}>
            <Text style={styles.label}>Idade</Text>
            <Picker selectedValue={age} onValueChange={setAge} style={styles.picker}>
              <Picker.Item label="Todas" value="" />
              <Picker.Item label="Filhote" value="Baby" />
              <Picker.Item label="Jovem" value="Young" />
              <Picker.Item label="Adulto" value="Adult" />
              <Picker.Item label="Idoso" value="Senior" />
            </Picker>
          </View>
        </View>

        <View style={styles.filtersRow}>
          <View style={styles.filterBox}>
            <Text style={styles.label}>Gênero</Text>
            <Picker selectedValue={gender} onValueChange={setGender} style={styles.picker}>
              <Picker.Item label="Todos" value="" />
              <Picker.Item label="Macho" value="Male" />
              <Picker.Item label="Fêmea" value="Female" />
            </Picker>
          </View>

          <TouchableOpacity style={styles.applyButton} onPress={fetchAnimals}>
            <Ionicons name="checkmark-circle-outline" size={20} color="#FFF" />
            <Text style={styles.applyText}>Aplicar</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.clearButton}
          onPress={() => {
            setType("");
            setGender("");
            setAge("");
            fetchAnimals("");
          }}
        >
          <Ionicons name="refresh-outline" size={18} color="#4CAF50" />
          <Text style={styles.clearText}>Limpar filtros</Text>
        </TouchableOpacity>
      </View>

      {/* 🐕 Lista de Animais */}
      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
  <FlatList
    data={animals}
    keyExtractor={(item) => item.id.toString()}
    renderItem={({ item }) => (
      <View style={styles.card}>
        <TouchableOpacity
          onPress={() => router.push(`/details/${item.id}`)}
          style={{ flex: 1 }}
        >
          <Image
            source={{
              uri: item.photos[0]?.medium || "https://place-puppy.com/200x200",
            }}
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

        {/* Botão de favoritar */}
        <TouchableOpacity
          onPress={() => toggleFavorite(item)}
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            backgroundColor: "rgba(255,255,255,0.8)",
            borderRadius: 20,
            padding: 4,
          }}
        >
          <Ionicons
            name={favorites.some(fav => fav.id === item.id) ? "heart" : "heart-outline"}
            size={24}
            color={favorites.some(fav => fav.id === item.id) ? "red" : "#777"}
          />
        </TouchableOpacity>
      </View>
    )}
  />
</Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF8F0", padding: 10 },
  filtersContainer: {
    backgroundColor: "#FFF",
    borderRadius: 15,
    padding: 12,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  filterTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#4CAF50",
  },
  input: {
    backgroundColor: "#f5f5f5",
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  filtersRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 10,
  },
  filterBox: {
    flex: 1,
    backgroundColor: "#f3f4f6",
    borderRadius: 12,
    paddingHorizontal: 8,
    height: 45,
    justifyContent: "center",
  },
  label: { fontSize: 12, fontWeight: "600", color: "#555" },
  picker: { flex: 1, color: "#333" },
  applyButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#4CAF50",
    paddingHorizontal: 14,
    height: 45,
    borderRadius: 12,
    justifyContent: "center",
  },
  applyText: { color: "#FFF", fontWeight: "600", marginLeft: 4 },
  clearButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#4CAF50",
    borderRadius: 12,
    paddingVertical: 10,
    marginTop: 5,
  },
  clearText: { color: "#4CAF50", fontWeight: "600", marginLeft: 6 },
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
