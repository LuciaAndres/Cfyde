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
            <Text style={styles.title}>Welcome to Cfyde!</Text>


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
        backgroundColor: '#EAD8B5',
        justifyContent: 'center',
        padding: 24,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#65442D',
        textAlign: 'center',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 15,
        color: '#8C704F',
        textAlign: 'center',
        marginBottom: 35,
    },
    heading: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#536B3F',
        marginBottom: 15,
    },
    input: {
        backgroundColor: '#F6E8C9',
        borderWidth: 1.5,
        borderColor: '#C6A575',
        borderRadius: 14,
        padding: 15,
        marginBottom: 14,
        color: '#65442D',
        fontSize: 15,
    },
    mainButton: {
        backgroundColor: '#A66B40',
        paddingVertical: 16,
        borderRadius: 15,
        alignItems: 'center',
        marginTop: 10,
        borderWidth: 2,
        borderColor: '#80502F',
        borderBottomWidth: 5,
        borderBottomColor: '#70452B',
        elevation: 3,
    },
    mainButtonText: {
        color: '#FFF0D5',
        fontSize: 15,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
    switchText: {
        color: '#536B3F',
        textAlign: 'center',
        marginTop: 22,
        fontSize: 14,
        fontWeight: '600',
    },
    separator: {
        height: 1,
        backgroundColor: '#C6A575',
        marginVertical: 25,
    },
    guestButton: {
        borderWidth: 2,
        borderColor: '#71864F',
        borderBottomWidth: 4,
        borderBottomColor: '#536B3F',
        backgroundColor: '#E2D6B6',
        paddingVertical: 14,
        borderRadius: 15,
        alignItems: 'center',
    },
    guestButtonText: {
        color: '#536B3F',
        fontSize: 14,
        fontWeight: 'bold',
    },
});
