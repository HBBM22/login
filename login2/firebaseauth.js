// Import Firebase SDKs
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js";
import { 
    getAuth, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword,
    sendEmailVerification,
    sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";
import { 
    getFirestore, 
    setDoc, 
    doc, 
    getDoc
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAMA2wKKbKJL3EzWWjarkGygXcr9dacZ94",
  authDomain: "himallogin-fedef.firebaseapp.com",
  projectId: "himallogin-fedef",
  storageBucket: "himallogin-fedef.firebasestorage.app",
  messagingSenderId: "120870769780",
  appId: "1:120870769780:web:6fa95102d592a0db91ad21"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Function to show messages
function showMessage(message, divId, isError = true) {
    const messageDiv = document.getElementById(divId);
    if (!messageDiv) return;
    messageDiv.textContent = message;
    messageDiv.style.display = "block";
    messageDiv.className = isError ? "messageDiv" : "messageDiv successMessage";
    
    setTimeout(() => {
        messageDiv.style.display = "none";
    }, 5000);
}

// Check if user is already logged in
const isLoggedIn = localStorage.getItem('isLoggedIn');
if (isLoggedIn === 'true' && window.location.pathname.includes('index.html')) {
    window.location.href = "dashboard.html";
}

// SIGN UP FUNCTIONALITY
const signUpButton = document.getElementById('submitSignUp');
if (signUpButton) {
    signUpButton.addEventListener('click', async (event) => {
        event.preventDefault();
        
        const email = document.getElementById('rEmail').value;
        const password = document.getElementById('rPassword').value;
        const firstName = document.getElementById('fName').value;
        const lastName = document.getElementById('lName').value;

        if (!email || !password || !firstName || !lastName) {
            showMessage('Please fill in all fields!', 'signUpMessage');
            return;
        }

        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            await sendEmailVerification(user);
            
            const userData = {
                email: email,
                firstName: firstName,
                lastName: lastName,
                emailVerified: false,
                createdAt: new Date().toISOString()
            };
            
            await setDoc(doc(db, "users", user.uid), userData);
            
            showMessage(
                'Account Created Successfully! Please check your email to verify your account.', 
                'signUpMessage', 
                false
            );
            
            document.getElementById('rEmail').value = '';
            document.getElementById('rPassword').value = '';
            document.getElementById('fName').value = '';
            document.getElementById('lName').value = '';
            
            setTimeout(() => {
                const signInContainer = document.getElementById('signIn');
                const signUpContainer = document.getElementById('signup');
                if (signInContainer && signUpContainer) {
                    signInContainer.style.display = "block";
                    signUpContainer.style.display = "none";
                }
            }, 3000);
            
        } catch (error) {
            const errorCode = error.code;
            if (errorCode === 'auth/email-already-in-use') {
                showMessage('Email Address Already Exists!', 'signUpMessage');
            } else if (errorCode === 'auth/weak-password') {
                showMessage('Password should be at least 6 characters!', 'signUpMessage');
            } else {
                showMessage('Unable to create User: ' + error.message, 'signUpMessage');
            }
            console.error("Signup error:", error);
        }
    });
}

// SIGN IN FUNCTIONALITY
const signInButton = document.getElementById('submitSignIn');
if (signInButton) {
    signInButton.addEventListener('click', async (event) => {
        event.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        
        if (!email || !password) {
            showMessage('Please enter email and password!', 'signInMessage');
            return;
        }
        
        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;
            
            if (!user.emailVerified) {
                showMessage(
                    'Please verify your email address before signing in. Check your inbox and spam folder.', 
                    'signInMessage'
                );
                return;
            }
            
            const userDoc = await getDoc(doc(db, "users", user.uid));
            let userName = '';
            
            if (userDoc.exists()) {
                const userData = userDoc.data();
                userName = `${userData.firstName} ${userData.lastName}`;
            }
            
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('userEmail', user.email);
            localStorage.setItem('userId', user.uid);
            localStorage.setItem('userName', userName);
            
            window.location.href = "dashboard.html";
            
        } catch (error) {
            const errorCode = error.code;
            if (errorCode === 'auth/user-not-found') {
                showMessage('No account found with this email!', 'signInMessage');
            } else if (errorCode === 'auth/wrong-password') {
                showMessage('Incorrect password!', 'signInMessage');
            } else if (errorCode === 'auth/invalid-credential') {
                showMessage('Invalid email or password!', 'signInMessage');
            } else {
                showMessage('Unable to sign in: ' + error.message, 'signInMessage');
            }
            console.error("Signin error:", error);
        }
    });
}

// RECOVER PASSWORD FUNCTIONALITY
const recoverLink = document.getElementById('recoverPassword');
if (recoverLink) {
    recoverLink.addEventListener('click', async (event) => {
        event.preventDefault();
        
        const email = document.getElementById('email').value;
        
        if (!email) {
            showMessage('Please enter your email address first!', 'signInMessage');
            return;
        }
        
        try {
            await sendPasswordResetEmail(auth, email);
            showMessage('Password reset email sent! Check your inbox.', 'signInMessage', false);
        } catch (error) {
            if (error.code === 'auth/user-not-found') {
                showMessage('No account found with this email!', 'signInMessage');
            } else {
                showMessage('Unable to send reset email: ' + error.message, 'signInMessage');
            }
            console.error("Password reset error:", error);
        }
    });
}

console.log("Firebase auth loaded successfully");