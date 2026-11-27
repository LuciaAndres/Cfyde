
import {
    StyleSheet,
    Text,
    View,
    TextInput,
    FlatList,
    ActivityIndicator,
    Image,
    Pressable,
    ScrollView
} from 'react-native';

import { useState, useEffect } from 'react';
import { beasts as localBeasts } from '../Data/beasts';

type RemoteBeast = {
    id: string;
    name: string;
    probability: number;
    type: string;
    description: string;
    rareza: string;
};

const API_URL = 'https://raw.githubusercontent.com/LuciaAndres/Cfyde/main/Data/beasts.json';

export default function CreatureResearchScreen() {
    const [beasts, setBeasts] = useState<RemoteBeast[]>([]);
    const [keyword, setKeyword] = useState('');
    const [selectedType, setSelectedType] = useState('All');
    const [selectedRarity, setSelectedRarity] = useState('All');
    const [selectedProbability, setSelectedProbability] = useState('All');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchBeasts = async () => {
            try {
                setLoading(true);
                setError('');

                const response = await fetch(API_URL);

                if (!response.ok) {
                    throw new Error('Error retrieving creatures');
                }

                const data: RemoteBeast[] = await response.json();

                setBeasts(data);
            } catch (err) {
                setError('Could not load creatures. Check your connection.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchBeasts();
    }, []);

    const filteredBeasts = beasts.filter(beast => {
        const matchesName = beast.name
            .toLowerCase()
            .includes(keyword.toLowerCase());

        const matchesType =
            selectedType === 'All' ||
            (selectedType === 'Unknown'
                ? beast.type === ''
                : beast.type === selectedType);

        const matchesRarity =
            selectedRarity === 'All' ||
            beast.rareza === selectedRarity;

        const matchesProbability =
            selectedProbability === 'All' ||
            beast.probability === Number(selectedProbability);

        return (
            matchesName &&
            matchesType &&
            matchesRarity &&
            matchesProbability
        );
    });

    const renderFilter = (
        options: string[],
        selected: string,
        onSelect: (value: string) => void
    ) => (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {options.map(option => (
                <Pressable
                    key={option}
                    style={[
                        styles.filterButton,
                        selected === option && styles.selectedFilter
                    ]}
                    onPress={() => onSelect(option)}
                >
                    <Text
                        style={[
                            styles.filterText,
                            selected === option && styles.selectedFilterText
                        ]}
                    >
                        {option === 'All' ? 'All' : option}
                    </Text>
                </Pressable>
            ))}
        </ScrollView>
    );

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Creature Research</Text>

            <TextInput
                style={styles.input}
                placeholder="Search creatures..."
                value={keyword}
                onChangeText={setKeyword}
            />

            <Text style={styles.filterTitle}>Habitat</Text>
            {renderFilter(
                ['All', 'Sea', 'Forest', 'Snow', 'Pond', 'Unknown'],
                selectedType,
                setSelectedType
            )}

            <Text style={styles.filterTitle}>Rarity</Text>
            {renderFilter(
                ['All', 'Normal', 'Rare', 'Extra Rare'],
                selectedRarity,
                setSelectedRarity
            )}

            <Text style={styles.filterTitle}>Capture probability</Text>
            {renderFilter(
                ['All', '10', '30', '60'],
                selectedProbability,
                setSelectedProbability
            )}

            {loading ? (
                <ActivityIndicator size="large" style={styles.loading} />
            ) : error ? (
                <Text>{error}</Text>
            ) : (
                <>
                    <Text style={styles.results}>
                        Results: {filteredBeasts.length}
                    </Text>

                    <FlatList
                        data={filteredBeasts}
                        keyExtractor={item => item.id}
                        renderItem={({ item }) => {
                            const localBeast = localBeasts.find(
                                beast => beast.id === item.id
                            );

                            return (
                                <View style={styles.card}>
                                    {localBeast && (
                                        <Image
                                            source={localBeast.Image}
                                            style={styles.creatureImage}
                                            resizeMode="contain"
                                        />
                                    )}

                                    <View style={styles.info}>
                                        <Text style={styles.name}>
                                            {item.name}
                                        </Text>

                                        <Text>Habitat: {item.type || 'Unknown'}</Text>
                                        <Text>Rarity: {item.rareza}</Text>
                                        <Text>
                                            Capture probability: {item.probability}%
                                        </Text>

                                        {item.description !== '' && (
                                            <Text>{item.description}</Text>
                                        )}
                                    </View>
                                </View>
                            );
                        }}
                        ListEmptyComponent={
                            <Text style={styles.empty}>
                                No creatures found.
                            </Text>
                        }
                    />
                </>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 15,
    },
    input: {
        borderWidth: 1,
        borderColor: '#999',
        borderRadius: 8,
        padding: 12,
        marginBottom: 12,
    },
    filterTitle: {
        fontWeight: 'bold',
        marginTop: 8,
        marginBottom: 5,
    },
    filterButton: {
        width: 105,
        height: 36,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 20,
        backgroundColor: '#eeeeee',
        marginRight: 8,
        marginBottom: 8,
    },
    selectedFilter: {
        backgroundColor: '#536B4F',
    },
    filterText: {
        color: '#333333',
        fontWeight: '600',
        textAlign: 'center',
    },
    selectedFilterText: {
        color: '#ffffff',
    },
    results: {
        marginVertical: 10,
        fontWeight: 'bold',
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        marginBottom: 12,
        borderRadius: 10,
        backgroundColor: '#eeeeee',
    },
    creatureImage: {
        width: 105,
        height: 105,
        marginRight: 12,
    },
    info: {
        flex: 1,
        gap: 4,
    },
    name: {
        fontSize: 17,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    loading: {
        marginTop: 30,
    },
    empty: {
        textAlign: 'center',
        marginTop: 20,
    },
});
