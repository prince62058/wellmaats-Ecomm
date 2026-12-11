import { useRef } from "react";
import { ChevronLeft, ChevronRight, ArrowRight, Package } from "lucide-react";
import { Link } from "react-router-dom";
import ShoppingProductTile from "@/components/shopping-view/product-tile";
import ScrollReveal from "./ScrollReveal";

function PackagesSection({ products = [], handleGetProductDetails, handleAddtoCart }) {
  const scrollRef = useRef(null);
  const packages = products.filter((p) => p.isPackage);
  if (!packages.length) return null;

  function scroll(dir) {
    if (scrollRef.current) scrollRef.current.scrollLeft += dir * 300;
  }

  return (
    <section className="py-10 bg-gradient-to-b from-white to-leaf/30">
      <div className="container mx-auto px-4">
        <div className="flex items-end justify-between mb-6">
          <div>
            <p className="text-gold text-[10px] font-bold uppercase tracking-[0.35em] mb-1 flex items-center gap-1.5">
              <Package className="w-3 h-3" /> Value Combos
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-forest">Combo Packages</h2>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => scroll(-1)} className="rounded-full border border-forest/20 p-2 hover:bg-leaf transition-colors">
              <ChevronLeft className="w-4 h-4 text-forest" />
            </button>
            <button type="button" onClick={() => scroll(1)} className="rounded-full border border-forest/20 p-2 hover:bg-leaf transition-colors">
              <ChevronRight className="w-4 h-4 text-forest" />
            </button>
            <Link to="/shop/packages" className="hidden md:flex items-center gap-1 text-sm font-semibold text-forest hover:text-gold ml-2 transition-colors">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto scrollbar-hide scroll-smooth pb-2"
        >
          {packages.map((product, i) => (
            <div key={product._id} className="shrink-0 w-[165px] sm:w-[200px] md:w-[220px]">
              <ScrollReveal delay={i * 50}>
                <ShoppingProductTile
                  product={product}
                  handleGetProductDetails={handleGetProductDetails}
                  handleAddtoCart={handleAddtoCart}
                />
              </ScrollReveal>
            </div>
          ))}
        </div>

        <div className="mt-6 text-center md:hidden">
          <Link to="/shop/packages" className="inline-flex items-center gap-1 text-sm font-semibold text-forest hover:text-gold transition-colors">
            View All Packages <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default PackagesSection;
