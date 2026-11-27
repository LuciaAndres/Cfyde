
import { initializeApp } from 'firebase/app';

import {
    initializeAuth,
    getReactNativePersistence
} from 'firebase/auth';

import { getFirestore } from 'firebase/firestore';

import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
    apiKey: "AIzaSyB7GamUZWQJIv1N5Po90nRFg_eqKzoOJto",
    authDomain: "cfyde-63833.firebaseapp.com",
    projectId: "cfyde-63833",
    storageBucket: "cfyde-63833.firebasestorage.app",
    messagingSenderId: "887073459140",
    appId: "1:887073459140:web:ef5c326fa8c4167e5bb291"
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
});

export const db = getFirestore(app);
