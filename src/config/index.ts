// Firebase Configuration
export const firebaseConfig = {
    apiKey: "AIzaSyAA8iFrb2BQ1B22qaL9b30PPPsmSLsbF6U",
    authDomain: "rideboard-fb112.firebaseapp.com",
    projectId: "rideboard-fb112",
    storageBucket: "rideboard-fb112.firebasestorage.app",
    messagingSenderId: "74078396035",
    appId: "1:74078396035:web:2be21bb757ef0d875d85b6"
};

// API Configuration
export const API_BASE_URL = process.env.API_BASE_URL || 'http://192.168.2.249:5001';
// export const API_BASE_URL = 'https://rideboard-app-backend-production.up.railway.app';

// Social Login Configuration
export const GOOGLE_CONFIG = {
    webClientId: "74078396035-ri5p2lneg4vg6kkrq62acetivvb5j5mc.apps.googleusercontent.com",
    iosClientId: "74078396035-o0bl2c8m2l9uk377vf49g5ins91640aq.apps.googleusercontent.com",
    androidClientId: "74078396035-j04ai31ot8g6n84msru3ke79r4bgbqp2.apps.googleusercontent.com",
};

export const FACEBOOK_CONFIG = {
    appId: "736530055388299",
    clientToken: "9bd9d54788d123dbb2ca70e9ba35612f",
};
