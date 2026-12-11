import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAllFilteredProducts, fetchProductDetails } from "@/store/shop/products-slice";
import { addToCart, fetchCartItems } from "@/store/shop/cart-slice";
import { useToast } from "@/components/ui/use-toast";
import ShoppingProductTile from "@/components/shopping-view/product-tile";
import { Package } from "lucide-react";
import ScrollReveal from "@/components/shopping-view/home/ScrollReveal";

function PackagesPage() {
  const dispatch = useDispatch();
  const { toast } = useToast();
  const { productList } = useSelector((s) => s.shopProducts);
  const { user } = useSelector((s) => s.auth);

  useEffect(() => {
    dispatch(fetchAllFilteredProducts({ filterParams: {}, sortParams: "price-lowtohigh" }));
  }, [dispatch]);

  const packages = (productList || []).filter((p) => p.isPackage);

  function handleGetProductDetails(id) { dispatch(fetchProductDetails(id)); }
  function handleAddtoCart(productId) {
    dispatch(addToCart({ userId: user?.id, productId, quantity: 1 })).then((d) => {
      if (d?.payload?.success) { dispatch(fetchCartItems(user?.id)); toast({ title: "Added to cart!" }); }
    });
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="bg-gradient-to-r from-[#149a4f] to-forest text-white py-10 px-4">
        <div className="container mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <Package className="w-6 h-6 text-gold" />
            <span className="text-gold text-xs font-bold uppercase tracking-widest">Value Combos</span>
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">Combo Packages</h1>
          <p className="text-white/75 text-sm">Multiple real products bundled together — one order, one price.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <p className="text-sm text-muted-foreground mb-4">{packages.length} package{packages.length === 1 ? "" : "s"} available</p>
        {packages.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
            {packages.map((product, i) => (
              <ScrollReveal key={product._id} delay={i * 40}>
                <ShoppingProductTile product={product} handleGetProductDetails={handleGetProductDetails} handleAddtoCart={handleAddtoCart} />
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-muted-foreground">No combo packages available right now.</div>
        )}
      </div>
    </div>
  );
}

export default PackagesPage;
