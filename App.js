import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  Alert,
  Linking,
  TextInput,
  SectionList, // Përdorim SectionList për organizim më të mirë
} from 'react-native';
import { AntDesign, Feather } from '@expo/vector-icons';

// Importimi i listës së kontakteve nga skedari i jashtëm
import CONTACTS from './assets/contacts'; 

// --- Funksioni për Grupunim Alfabetik ---
const groupContacts = (contacts) => {
  const grouped = contacts.reduce((acc, contact) => {
    const firstLetter = contact.name[0].toUpperCase();
    if (!acc[firstLetter]) {
      acc[firstLetter] = [];
    }
    acc[firstLetter].push(contact);
    return acc;
  }, {});

  // Kthe formatin për SectionList, duke i sortuar sipas shkronjës
  const sections = Object.keys(grouped)
    .sort() 
    .map(key => ({
      title: key,
      data: grouped[key].sort((a, b) => a.name.localeCompare(b.name)),
    }));

  return sections;
};

// --- Komponenta e veçantë për çdo kontakt (Card) ---
const ContactItem = ({ contact }) => {
  // Funksioni për thirrje (Call)
  const handleCall = () => {
    // Te beje call direkte
    Linking.openURL(`tel:${contact.phone}`);
  };

  // Funksioni për dërgimin e emailit (Email)
  const handleEmail = () => {
    // Te dergoj email direkte
    Linking.openURL(`mailto:${contact.email}`);
  };

  // Funksioni për shfaqjen e detajeve (opsional, kur klikohet rreshti)
  const handlePressDetails = () => {
    Alert.alert(
      `${contact.name}`,
      `E-mail: ${contact.email}\nTel: ${contact.phone}\nAdresa: ${contact.address}`,
      [{ text: 'OK' }],
    );
  };

  return (
    <View style={styles.listItemWrapper}> 
      <TouchableOpacity onPress={handlePressDetails} style={styles.card}>
        <Image source={{ uri: contact.avatar }} style={styles.avatar} />
        <View style={styles.infoContainer}>
          <Text style={styles.nameText} numberOfLines={1}>
            {contact.name}
          </Text>
          <Text style={styles.detailText} numberOfLines={1}>
            {contact.phone}
          </Text>
        </View>
        
        {/* Dy Butonat: Call dhe Email */}
        <View style={styles.actionButtonsContainer}>
          {/* Butoni 1: Call (Tjetra per call) */}
          <TouchableOpacity style={styles.actionButton} onPress={handleCall}>
            <AntDesign name="phone" size={20} color="#00C853" />
          </TouchableOpacity>
          {/* Butoni 2: Email (Njera per call tjetra per email) */}
          <TouchableOpacity style={styles.actionButton} onPress={handleEmail}>
            <Feather name="mail" size={20} color="#1E88E5" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </View>
  );
};

// --- Komponenta kryesore e aplikacionit ---
export default function App() {
  // useState for search query
  const [searchQuery, setSearchQuery] = useState('');

  // 1. Logjika e filtrimit (filter contacts by name as user types, case-insensitive)
  const filteredList = useMemo(() => {
    const query = searchQuery.toLowerCase();
    
    // .filter() on contacts array
    return CONTACTS.filter(contact =>
      // .toLoweCase() for case-insensitive search
      contact.name.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  // 2. Gruponi kontaktet e filtruara në seksione
  const sections = useMemo(() => {
    return groupContacts(filteredList);
  }, [filteredList]);

  const renderSectionHeader = ({ section: { title } }) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionHeaderText}>{title}</Text>
    </View>
  );

  const keyExtractor = (item) => item.id;
  const renderItem = ({ item }) => <ContactItem contact={item} />;

  // clear button to reset search
  const handleClearSearch = () => {
    setSearchQuery('');
  };
  
  // Kontrolloni numrin e rezultateve të filtruara (Display count of filtered results)
  const resultCount = filteredList.length;

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Lista e Kontakteve</Text>

      {/* Add TextInput above FlatList (tani SectionList) */}
      <View style={styles.searchContainer}>
        <Feather name="search" size={20} color={styles.detailText.color} style={{ marginRight: 8 }} />
        <TextInput
          style={styles.searchInput}
          placeholder="Kërko kontaktin sipas emrit..."
          placeholderTextColor={styles.detailText.color}
          value={searchQuery}
          onChangeText={setSearchQuery} 
        />
        {/* clear button to reset search */}
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={handleClearSearch} style={styles.clearButton}>
            <AntDesign name="closecircle" size={18} color={styles.detailText.color} />
          </TouchableOpacity>
        )}
      </View>

      {/* Display count of filtered results */}
      <Text style={styles.countText}>
        {resultCount} rezultate të gjetura
      </Text>

      {/* SectionList - scroll smooth guaranteed by native implementation */}
      {resultCount > 0 ? (
        <SectionList
          sections={sections}
          renderItem={renderItem}
          renderSectionHeader={renderSectionHeader}
          keyExtractor={keyExtractor}
          contentContainerStyle={styles.listContent}
          initialNumToRender={10}
          windowSize={21}
          stickySectionHeadersEnabled={true}
        />
      ) : (
        <View style={styles.noResultsContainer}>
          <Text style={styles.noResultsText}>Nuk u gjet asnjë kontakt.</Text>
        </View>
      )}

    </View>
  );
}

// --- Stilizimi me Dark Mode ---
const styles = StyleSheet.create({
  // Paleta e Dark Mode (te jete dark mode)
  container: {
    flex: 1,
    backgroundColor: '#121212', // Sfond i errët kryesor
    paddingTop: 50,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 10,
    color: '#E0E0E0',
  },
  listContent: {
    paddingHorizontal: 10,
    paddingBottom: 20,
  },
  // Stilizimi i Seksionit Header (Headerat A, B, C...)
  sectionHeader: {
    backgroundColor: '#383838', 
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#454545',
  },
  sectionHeaderText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#BB86FC', // Ngjyra e theksit
  },
  listItemWrapper: {
    backgroundColor: '#121212', 
  },
  // Stilizimi i Card (gjate scroll te jete smooth)
  card: {
    flexDirection: 'row',
    backgroundColor: '#1E1E1E', // Sfond i errët për kartën
    borderRadius: 0, 
    marginVertical: 0, 
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#2C2C2C', 
    elevation: 0,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 15,
    borderWidth: 2,
    borderColor: '#BB86FC',
  },
  infoContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  nameText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  detailText: {
    fontSize: 13,
    color: '#A0A0A0',
  },
  // Stilizimi i Kërkimit (Add Search section)
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2C2C2C',
    borderRadius: 10,
    marginHorizontal: 15,
    paddingHorizontal: 10,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    height: 40,
    color: '#FFFFFF',
    fontSize: 16,
  },
  clearButton: {
    padding: 5,
  },
  countText: {
    color: '#BB86FC',
    textAlign: 'right',
    marginRight: 15,
    marginBottom: 10,
    fontWeight: '500',
  },
  // Stilizimi i Butonave (nje card njera per call tjetra per email)
  actionButtonsContainer: {
    flexDirection: 'row',
    marginLeft: 10,
    borderLeftWidth: 1,
    borderLeftColor: '#333333',
    paddingLeft: 10,
  },
  actionButton: {
    marginLeft: 10,
    padding: 5,
  },
  noResultsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  noResultsText: {
    fontSize: 18,
    color: '#A0A0A0',
  },
});