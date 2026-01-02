import { jsPDF } from 'jspdf';
import { CollectionItem, CollectionType, User } from '../types';

export const generateCollectionPDF = (collection: CollectionType, items: CollectionItem[], user: User) => {
  const doc = new jsPDF();

  // Header
  doc.setFontSize(22);
  doc.setTextColor(14, 165, 233); // brand-500
  doc.text(collection.name, 14, 20);

  doc.setFontSize(12);
  doc.setTextColor(100);
  doc.text(collection.description, 14, 30);

  doc.setFontSize(10);
  doc.setTextColor(150);
  doc.text(`Proprietário: ${user.name}`, 14, 40);
  doc.text(`Email: ${user.email}`, 14, 45);
  doc.text(`Total de Itens: ${items.length}`, 14, 50);

  let yPos = 65;

  // Simple Table Header manually (using simple text for this version to avoid complex autotable dependency issues if not loaded)
  // Or better, let's iterate items and create cards
  
  doc.setLineWidth(0.5);
  doc.setDrawColor(200);
  doc.line(14, 55, 196, 55);

  items.forEach((item, index) => {
    if (yPos > 250) {
      doc.addPage();
      yPos = 20;
    }

    doc.setFontSize(14);
    doc.setTextColor(0);
    doc.text(`${index + 1}. ${item.name}`, 14, yPos);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Marca/Modelo: ${item.brand}`, 14, yPos + 6);
    doc.text(`Categoria: ${item.category}`, 14, yPos + 11);
    
    doc.setFontSize(11);
    doc.setTextColor(22, 163, 74); // Green
    doc.text(`Valor Est.: R$ ${item.value.toFixed(2)}`, 140, yPos);

    // Optional: Add small image thumbnail if data allows and doesn't crash memory
    // Currently skipping image embedding in list view for performance, only text data.
    
    yPos += 20;
  });

  doc.save(`colecao_${collection.name.replace(/\s+/g, '_').toLowerCase()}.pdf`);
};

export const generateItemPDF = (item: CollectionItem, collectionName: string, user: User) => {
  const doc = new jsPDF();

  // Title
  doc.setFontSize(24);
  doc.setTextColor(0);
  doc.text(item.name, 105, 20, { align: 'center' });

  // Collection Info
  doc.setFontSize(12);
  doc.setTextColor(100);
  doc.text(`Coleção: ${collectionName}`, 105, 30, { align: 'center' });

  // Image
  if (item.image) {
    try {
      // Add Image (x, y, w, h)
      doc.addImage(item.image, 'JPEG', 55, 40, 100, 100, undefined, 'FAST');
    } catch (e) {
      console.error("Erro ao adicionar imagem ao PDF", e);
    }
  }

  // Details
  const startY = 150;
  
  doc.setFontSize(14);
  doc.setTextColor(0);
  doc.text(`Detalhes do Item`, 20, startY);
  
  doc.setLineWidth(0.5);
  doc.line(20, startY + 2, 190, startY + 2);

  doc.setFontSize(12);
  doc.setTextColor(80);
  
  doc.text(`Marca / Modelo:`, 20, startY + 15);
  doc.setTextColor(0);
  doc.text(item.brand, 70, startY + 15);

  doc.setTextColor(80);
  doc.text(`Categoria:`, 20, startY + 25);
  doc.setTextColor(0);
  doc.text(item.category, 70, startY + 25);

  doc.setTextColor(80);
  doc.text(`Valor Estimado:`, 20, startY + 35);
  doc.setTextColor(22, 163, 74); // Green
  doc.text(`R$ ${item.value.toFixed(2)}`, 70, startY + 35);

  // Footer / Contact
  doc.setFontSize(10);
  doc.setTextColor(150);
  doc.text(`Item pertencente a ${user.name}`, 105, 280, { align: 'center' });
  doc.text(`Email: ${user.email}`, 105, 285, { align: 'center' });

  doc.save(`item_${item.name.replace(/\s+/g, '_').toLowerCase()}.pdf`);
};