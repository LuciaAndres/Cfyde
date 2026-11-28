
import { View, Text, TextInput, Pressable, StyleSheet, Alert, ActivityIndicator,} from 'react-native';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';
import { useState } from 'react';

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
} from 'firebase/auth';

type AuthScreenProps = {
    onGuest: () => void;
};

export default function AuthScreen({ onGuest }: AuthScreenProps) {
    const [isRegistering, setIsRegistering] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [username, setUsername] = useState('');

    const handleAuth = async () => {
        if (!email.trim() || !password || (isRegistering && !username.trim())) {
            Alert.alert('Missing information', 'Enter your email and password.');
            return;
        }

        try {
            setLoading(true);

            if (isRegistering) {
                const userCredential = await createUserWithEmailAndPassword(
                    auth,
                    email.trim(),
                    password
                );

                await setDoc(
                    doc(db, 'users', userCredential.user.uid),
                    {
                        username: username.trim(),
                    },
                    { merge: true }
                );

            }else {
                await signInWithEmailAndPassword(
                    auth,
                    email.trim(),
                    password
                );
            }
        } catch (error: any) {
            Alert.alert('Authentication error', error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Cfyde</Text>

            <Text style={styles.subtitle}>
                Your creature adventure begins here
            </Text>

            <Text style={styles.heading}>
                {isRegistering ? 'Create account' : 'Welcome back'}
            </Text>
            
            {isRegistering && (
                <TextInput
                    style={styles.input}
                    placeholder="Username"
                    autoCapitalize="none"
                    value={username}
                    onChangeText={setUsername}
                />
            )}

            <TextInput
                style={styles.input}
                placeholder="Email"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
            />

            <TextInput
                style={styles.input}
                placeholder="Password"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
            />

            <Pressable
                style={styles.mainButton}
                onPress={handleAuth}
                disabled={loading}
            >
                {loading ? (
                    <ActivityIndicator color="white" />
                ) : (
                    <Text style={styles.mainButtonText}>
                        {isRegistering ? 'Create account' : 'Log in'}
                    </Text>
                )}
            </Pressable>

            <Pressable
                onPress={() => setIsRegistering(!isRegistering)}
                disabled={loading}
            >
                <Text style={styles.switchText}>
                    {isRegistering
                        ? 'Already have an account? Log in'
                        : "Don't have an account? Register"}
                </Text>
            </Pressable>

            <View style={styles.separator} />

            <Pressable
                style={styles.guestButton}
                onPress={onGuest}
                disabled={loading}
            >
                <Text style={styles.guestButtonText}>
                    Continue as guest
                </Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 25,
        backgroundColor: '#F3EFE5',
    },
    title: {
        fontSize: 42,
        fontWeight: 'bold',
        textAlign: 'center',
        color: '#536B4F',
    },
    subtitle: {
        textAlign: 'center',
        marginBottom: 45,
        color: '#777',
    },
    heading: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
    },
    input: {
        backgroundColor: 'white',
        borderRadius: 10,
        padding: 14,
        marginBottom: 12,
    },
    mainButton: {
        backgroundColor: '#536B4F',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 8,
    },
    mainButtonText: {
        color: 'white',
        fontWeight: 'bold',
    },
    switchText: {
        textAlign: 'center',
        marginTop: 18,
        color: '#536B4F',
    },
    separator: {
        height: 1,
        backgroundColor: '#CCC',
        marginVertical: 25,
    },
    guestButton: {
        padding: 15,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#536B4F',
        alignItems: 'center',
    },
    guestButtonText: {
        color: '#536B4F',
        fontWeight: 'bold',
    },
});
