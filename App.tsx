
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View, Image,} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { onAuthStateChanged, User, signOut  } from 'firebase/auth';
import { auth, db } from './firebaseConfig';
import { doc, onSnapshot } from 'firebase/firestore';

import AuthScreen from './Screens/AuthScreen';

import HomeScreen from './Screens/HomeScreen';
import Collection from './Screens/Collection';
import Inventory from './Screens/InventoryScreen';
import MapScreen from './Screens/MapScreen';
import EncounterScreen from './Screens/EncounterScreen';
import MissionsScreen from './Screens/MissionsScreen';
import CreatureResearchScreen from './Screens/CreatureResearchScreen';
import PhotosScreen from './Screens/PhotoScreen';

import { InventoryProvider } from './Context/InventoryContext';
import { CapturedBeastsProvider } from './Context/CapturedBeastsContext';
import { PlayerProvider } from './Context/PlayerContext';
import { MissionsProvider } from './Context/MissionsContext';

import type { RootStackParamList } from './types';
import { useFonts } from 'expo-font';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator<RootStackParamList>();

function MainTabs({onLogout,username,isGuest,}: {onLogout: () => void; username: string; isGuest: boolean;}) {
  
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: '#f0afe5',
          borderTopWidth: 0,
          elevation: 0,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        children={() => ( 
          <HomeScreen  onLogout={onLogout} username={username}isGuest={isGuest} />
        )}
        options={{
          tabBarIcon: () => (
            <Image
              source={require('./assets/imagenes/CasaIcon.png')}
              style={{ width: 50, height: 50 }}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Collection"
        component={Collection}
        options={{
          tabBarIcon: () => (
            <Image
              source={require('./assets/imagenes/LibroIcon.png')}
              style={{ width: 50, height: 50 }}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Map"
        component={MapScreen}
        options={{
          tabBarIcon: () => (
            <Image
              source={require('./assets/imagenes/MapaIcon.png')}
              style={{ width: 50, height: 50 }}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Inventory"
        component={Inventory}
        options={{
          tabBarIcon: () => (
            <Image
              source={require('./assets/imagenes/MochilaIcon.png')}
              style={{ width: 50, height: 50 }}
            />
          ),
        }}
      />
      <Tab.Screen
          name="Photos"
          component={PhotosScreen}
          options={{
          tabBarIcon: () => (
            <Image
              source={require('./assets/imagenes/camara.png')}
              style={{ width: 85, height: 95 }}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

function GameNavigation({onLogout,username,isGuest,}: {onLogout: () => void; username: string; isGuest: boolean;}) {
  return (
    <PlayerProvider>
      <InventoryProvider>
        <MissionsProvider>
          <CapturedBeastsProvider>
            <NavigationContainer>
              <Stack.Navigator screenOptions={{ headerShown: false }}>
                <Stack.Screen name="MainTabs" children={() => (
                        <MainTabs onLogout={onLogout} username={username} isGuest={isGuest}/>
                    )}
                />
                <Stack.Screen name="Encounter" component={EncounterScreen} />
                <Stack.Screen name="Missions" component={MissionsScreen} />
                <Stack.Screen
                  name="CreatureResearch"
                  component={CreatureResearchScreen}
                />
              </Stack.Navigator>
            </NavigationContainer>
          </CapturedBeastsProvider>
        </MissionsProvider>
      </InventoryProvider>
    </PlayerProvider>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState('');
  const [fontsLoaded] = useFonts({
    MatchaStyle: require('./assets/fonts/MatchaStyle.ttf'),
  });
  const handleLogout = async () => {
      try {
          if (auth.currentUser) {
              await signOut(auth);
          }

          setIsGuest(false);

      } catch (error) {
          console.log('Error signing out:', error);
      }
  };
  useEffect(() => {
      let unsubscribeUserDoc: (() => void) | undefined;

      const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
          setUser(currentUser);

          if (unsubscribeUserDoc) {
              unsubscribeUserDoc();
              unsubscribeUserDoc = undefined;
          }

          if (currentUser) {
              unsubscribeUserDoc = onSnapshot(
                  doc(db, 'users', currentUser.uid),
                  (snapshot) => {
                      setUsername(
                          snapshot.exists()
                              ? snapshot.data().username || 'Player'
                              : 'Player'
                      );
                      setLoading(false);
                  },
                  (error) => {
                      console.log('Error loading username:', error);
                      setUsername('Player');
                      setLoading(false);
                  }
              );
          } else {
              setUsername('');
              setLoading(false);
          }
      });

      return () => {
          unsubscribeAuth();
          unsubscribeUserDoc?.();
      };
  }, []);

  if (loading || !fontsLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#536B4F" />
        <Text style={styles.loadingText}>Loading Cfyde...</Text>
      </View>
    );
  }

  return (
    <>
      <StatusBar style="auto" />

      {user || isGuest ? (
        <GameNavigation onLogout={handleLogout} username={username} isGuest={isGuest} />
      ) : (
        <AuthScreen onGuest={() => setIsGuest(true)} />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3EFE5',
  },
  loadingText: {
    marginTop: 12,
    color: '#536B4F',
  },
});
