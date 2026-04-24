export default function Footer() {
  return (
    <footer
      style={{
        borderTop: "1px solid #e5e7eb",
        padding: "12px 16px",
        marginTop: 24,
        
        // 🏆 PROPIEDADES FLEXBOX AÑADIDAS:
        display: "flex",
        justifyContent: "space-between", // Empuja los elementos a los extremos
        alignItems: "center",            // Alinea verticalmente (centrado)
      }}
    >
      <small>Inventario Sueños Perfectos</small>
      <small>Chavez Juan, Toccheti Pablo</small>
    </footer>
  );
}
