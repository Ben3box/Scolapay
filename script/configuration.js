// Événement pour tester la connectivité gRPC/REST avec LND via Django
document.getElementById('btn-test-connection').addEventListener('click', async function() {
    const host = document.getElementById('node-host').value;
    const port = document.getElementById('node-port').value;
    const btnTest = document.getElementById('btn-test-connection');
    
    btnTest.innerText = "Test en cours (Ping LND)...";
    btnTest.disabled = true;

    try {
        const response = await fetch('/api/lnd/test-connexion/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ host: host, port: port })
        });

        const data = await response.json();
        if (response.ok && data.status === 'success') {
            alert("✅ Connexion réussie avec le nœud Polar ! Infostream opérationnel.");
        } else {
            throw new Error(data.message || "Impossible de joindre le nœud.");
        }
    } catch (error) {
        alert("❌ Erreur de connexion : " + error.message + "\nVérifiez que Polar est démarré et que le port est correct.");
    } finally {
        btnTest.innerText = "🔄 Tester la connexion";
        btnTest.disabled = false;
    }
});

// Événement de soumission du formulaire final
document.getElementById('lnd-config-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    const btnSave = document.getElementById('btn-save-config');
    btnSave.innerText = "Sauvegarde...";
    
    // Ajoutez ici votre logique d'enregistrement fetch classique vers Django
    setTimeout(() => {
        alert("💾 Configuration LND mise à jour et enregistrée localement.");
        btnSave.innerText = "💾 Enregistrer la configuration";
    }, 800);
});