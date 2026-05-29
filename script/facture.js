document.getElementById('invoice-form').addEventListener('submit', async function(e) {
    e.preventDefault();

    // 1. Récupération des valeurs du formulaire
    const matricule = document.getElementById('student-matricule').value;
    const description = document.getElementById('invoice-desc').value;
    const montant = document.getElementById('amount-sats').value;
    
    const btnSubmit = document.getElementById('btn-submit-invoice');
    const emptyState = document.getElementById('qr-empty-state');
    const activeState = document.getElementById('qr-active-state');
    const qrTarget = document.getElementById('qr-code-target');
    const canvas = document.getElementById('stegano-canvas');
    const ctx = canvas.getContext('2d');

    // Verrouillage de l'interface pendant l'appel réseau
    btnSubmit.innerText = "Appel LND & Encodage LSB...";
    btnSubmit.disabled = true;

    try {
        // 2. Envoi de la demande au serveur Django
        const response = await fetch('/api/factures/creer/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                matricule: matricule,
                description: description,
                montant_sats: montant
            })
        });

        if (!response.ok) throw new Error('Erreur lors de la communication avec le nœud LND.');

        // 3. Récupération de l'image brute du QR Code renvoyée par le backend
        const imageBlob = await response.blob();
        const imageUrl = URL.createObjectURL(imageBlob);

        // 4. Lancement du processus de stéganographie via le Canvas
        let qrImage = new Image();
        qrImage.src = imageUrl;
        
        qrImage.onload = function() {
            canvas.width = qrImage.width;
            canvas.height = qrImage.height;
            ctx.drawImage(qrImage, 0, 0);

            // Préparation des métadonnées invisibles
            const secretPayload = `SCOLAPAY|${matricule}|${montant}\0`;

            // Extraction du tableau de pixels RGBA
            let imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            let pixels = imgData.data;

            // Conversion de la chaîne secrète en bits (0 et 1)
            let bitString = "";
            for (let i = 0; i < secretPayload.length; i++) {
                let bin = secretPayload.charCodeAt(i).toString(2);
                while (bin.length < 8) bin = "0" + bin;
                bitString += bin;
            }

            if (bitString.length > pixels.length) {
                alert("Erreur : La taille de l'image du QR Code est insuffisante.");
                return;
            }

            // Application de l'algorithme LSB
            for (let i = 0; i < bitString.length; i++) {
                pixels[i] = (pixels[i] & 254) | parseInt(bitString[i]);
            }

            // Réécriture des données altérées sur le canvas
            ctx.putImageData(imgData, 0, 0);

            // 5. Remplacement de l'état d'attente par l'image chiffrée finale
            const finalStaganoImage = canvas.toDataURL("image/png");
            
            emptyState.classList.add('hidden');
            qrTarget.innerHTML = `
                <img src="${finalStaganoImage}" 
                     alt="QR Code Scolapay Sécurisé" 
                     style="max-width: 240px; border: 4px solid white; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
                <br>
                <a href="${finalStaganoImage}" download="scolapay_${matricule}.png" class="status-tag tag-success" style="display:inline-block; margin-top:10px; text-decoration:none;">
                    📥 Enregistrer le reçu PNG
                </a>`;
            activeState.classList.remove('hidden');
        };

    } catch (error) {
        alert("Erreur système Scolapay : " + error.message);
    } finally {
        // Restauration de l'état du bouton initial
        btnSubmit.innerText = "⚡ Générer la facture Lightning";
        btnSubmit.disabled = false;
    }
});

// --- AUTO-COMPLÉTION DU MATRICULE DEPUIS L'URL (Sorti de la fonction submit !) ---
document.addEventListener("DOMContentLoaded", function () {
    const urlParams = new URLSearchParams(window.location.search);
    const matriculeParam = urlParams.get('matricule');

    if (matriculeParam) {
        const inputMatricule = document.getElementById('student-matricule');
        if (inputMatricule) {
            inputMatricule.value = matriculeParam;
            
            // Effet visuel d'aide
            inputMatricule.style.backgroundColor = "#eff6ff"; 
            inputMatricule.style.borderColor = "#2563eb";
            
            // Focus sur la description pour faire gagner du temps
            const inputDesc = document.getElementById('invoice-desc');
            if (inputDesc) inputDesc.focus();
        }
    }
});