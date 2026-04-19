const runTwilioDiagnostics = async () => {
    try {
        console.log("==========================================");
        console.log("📡 INITIATING TWILIO NETWORK DIAGNOSTICS 📡");
        console.log("==========================================");

        process.stdout.write("Pinging /api/auth/send-otp... ");
        const res = await fetch('http://localhost:5000/api/auth/send-otp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone: '9651114502' })
        });
        
        const data = await res.json();
        
        if (res.ok) {
            console.log("✅ REQUEST ACCEPTED BY NODE SERVER");
            console.log("Check backend console logs to see if Twilio rejected the SID/Keys.");
        } else {
            console.log("❌ REJECTED:", data.error || data);
        }
    } catch(e) {
        console.error("Diagnostic framework crashed:", e);
    }
}
runTwilioDiagnostics();
