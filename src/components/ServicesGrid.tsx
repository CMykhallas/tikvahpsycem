
import React from "react";
import { motion } from "framer-motion";
import { ServiceCard } from "./ServiceCard";
import { useServicesCatalog } from "@/hooks/useServicesCatalog";

export const ServicesGrid: React.FC = () => {
  const { data: services, isLoading, isError, refetch } = useServicesCatalog();

  if (isLoading) {
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="h-64 bg-muted rounded-lg"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div role="alert" className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-950">
        <p>O catálogo de serviços não pôde ser atualizado. Pode continuar a marcação abaixo.</p>
        <button type="button" onClick={() => refetch()} className="mt-2 font-semibold underline">
          Tentar novamente
        </button>
      </div>
    );
  }

  if (!services?.length) {
    return <p className="text-muted-foreground">Não existem serviços publicados neste momento.</p>;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
    >
      {services?.map((service, index) => (
        <motion.div
          key={service.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
        >
          <ServiceCard 
            id={service.id}
            name={service.title}
            description={service.short_description || "Contacte-nos para conhecer este serviço."}
            price={service.price_from}
            currency={service.currency || "MZN"}
            duration_label={service.duration_label}
            category={service.area_name || "Serviços"}
          />
        </motion.div>
      ))}
    </motion.div>
  );
};
