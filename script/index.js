document.getElementById('payment-form').addEventListener('submit', async function(e) {
    e.preventDefault(); // Empêche le rechargement de la page

    const studentId = document.getElementById('student-id').value;
    const month = document.getElementById('month').value;
    const btnGenerate = document.getElementById('btn-generate');
    const qrContainer = document.getElementById('qr-container');
    const qrPlaceholder = document.getElementById('qr-code-placeholder');

    // Changement d'état du bouton pendant le traitement
    btnGenerate.innerText = "Génération en cours...";
    btnGenerate.disabled = true;

    try {
        // Envoi des données vers l'API Django (ajustez l'URL selon votre routage Django)
        const response = await fetch('/api/paiement/generer/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                // Si vous utilisez les sessions Django, incluez le token CSRF ici si nécessaire
                // 'X-CSRFToken': getCookie('csrftoken') 
            },
            body: JSON.stringify({
                student_id: studentId,
                month: month
            })
        });

        if (!response.ok) {
            throw new Error('Erreur lors de la génération de la facture');
        }

        // Récupération du flux de l'image (Blob) renvoyé par la vue Django (stegano_img)
        const imageBlob = await response.blob();
        const imageUrl = URL.createObjectURL(imageBlob);

        // Injection de l'image dans le HTML
        qrPlaceholder.innerHTML = `<img src="${imageUrl}" alt="QR Code Facture Lightning" style="max-width: 100%; border-radius: 8px;">`;
        
        // Affichage du bloc conteneur du QR Code
        qrContainer.classList.remove('hidden');
        document.getElementById('payment-status').innerText = "En attente de paiement sur le réseau...";
        document.getElementById('payment-status').style.color = "#f59e0b";

    } catch (error) {
        alert("Erreur: " + error.message);
    } finally {
        // Restoration du bouton
        btnGenerate.innerText = "Génération du QR Code";
        btnGenerate.disabled = false;
    }
});