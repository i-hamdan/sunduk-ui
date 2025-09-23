// ContactsScreen.tsx
import React, { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import Contacts from "react-native-contacts";

export default function ContactsScreen() {
  const [contacts, setContacts] = useState([]);

  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = () => {
    Contacts.getAll()
      .then((contactsList) => {
        setContacts(contactsList);
      })
      .catch((err) => {
        console.warn("Error fetching contacts", err);
      });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>My Contacts</Text>
      <FlatList
        data={contacts}
        keyExtractor={(item) => item.recordID}
        renderItem={({ item }) => (
          <View style={styles.contactItem}>
            <Text style={styles.name}>{item.displayName}</Text>
            {item.phoneNumbers.length > 0 && (
              <Text style={styles.phone}>{item.phoneNumbers[0].number}</Text>
            )}
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  heading: { fontSize: 22, fontWeight: "bold", marginBottom: 10, color: "#000" },
  contactItem: { marginBottom: 12, borderBottomWidth: 0.5, paddingBottom: 8 },
  name: { fontSize: 18 , color: "#333"},
  phone: { fontSize: 14, color: "gray" },
});
