// // import Image from "next/image";
// // import { React, useRef, useMemo } from "react";
// // import Head from "next/head";
// // import { useState, useEffect } from "react";
// // import { IoStarHalfSharp, IoStarSharp } from "react-icons/io5";
// // import { FaNoteSticky } from "react-icons/fa6";
// // import { FaGlobeAmericas, FaMemory } from "react-icons/fa";
// // import { SlCheck } from "react-icons/sl";
// // import { LuLaptopMinimalCheck } from "react-icons/lu";
// // import { RiShoppingBag3Fill } from "react-icons/ri";
// // import { MdOutlineAddShoppingCart, MdSupportAgent, MdVerified, MdSdStorage } from "react-icons/md";
// // import { AiFillThunderbolt } from "react-icons/ai";
// // import { GiProcessor } from "react-icons/gi";
// // import { BsFillLaptopFill, BsPciCardSound } from "react-icons/bs";
// // import { PiGraphicsCard } from "react-icons/pi";
// // import { fetchFromStrapi } from "@/lib/strapi";
// // import useCurrency from "@/hook/useCurrency";
// // import { useDispatch } from "react-redux";
// // import { addToCart } from "@/store/cartSlice";
// // import { useRouter } from "next/router";
// // import ProductPageSkeleton from "@/components/ProductPageSkeleton";
// // import { toast } from "sonner";
// // import ReactMarkdown from "react-markdown";
// // import DynamicBreadcrumb from "@/components/DynamicBreadcrumb";
// // import { getProductBreadcrumbs } from "@/lib/breadcrumbs";
// // import "swiper/css";
// // import { Swiper, SwiperSlide } from "swiper/react";
// // import { Navigation } from "swiper/modules"; // ✅ import Navigation
// // import "swiper/css/navigation"; // ✅ import navigation styles
// // import { platformIcons } from "@/lib/platformIcons";
// // import HoverCard from "@/components/HoverCard";
// // // import { getStrapiMedia } from "@/lib/media";
// // import { getStrapiMedia } from '@/lib/getStrapiMedia';
// // import RegionFlag from '@/components/RegionFlag';


// // export async function getServerSideProps({ params }) {
// //   const { slug } = params;

// //   try {
// //     const res = await fetch(
// //       `${process.env.NEXT_PUBLIC_API_URL}/products/${slug}`
// //     );

// //     if (!res.ok) {
// //       if (res.status === 404) {
// //         return {
// //           notFound: true,
// //         };
// //       }

// //       throw new Error(
// //         `Product API request failed with status ${res.status}`
// //       );
// //     }

// //     const result = await res.json();

// //     return {
// //       props: {
// //         product: result?.data?.product || null,
// //         variations: result?.data?.variations || [],
// //       },
// //     };
// //   } catch (error) {
// //     console.error('Product page API error:', error);

// //     return {
// //       notFound: true,
// //     };
// //   }
// // }

// // export default function ProductPage({ product, variations }) {

// //   // Destructure minimum and recommended requirements safely and languages also...
// //   const minimumRequirements = product?.minimumRequirement || {};
// //   const recommendedRequirements = product?.recommendedRequirement || {};
// //   const Audio = product?.audio_language || {};
// //   const Interface = product?.interface_language || {};
// //   const Subtitles = product?.subtitles_language || {};
// //   const Tags = product?.Tags || [];

// //   const productVariations = variations || [];

// //   const allEditions = [product, ...productVariations];

// //   const uniqueEditions = Array.from(
// //     new Map(
// //       allEditions
// //         .filter(
// //           (p) =>
// //             p.region?.toLowerCase() ===
// //             product.region?.toLowerCase()
// //         )
// //         .filter((p) => p.var_title)
// //         .map((p) => [p.var_title, p])
// //     ).values()
// //   );

// //   const allVariants = useMemo(
// //     () => [product, ...productVariations].filter(Boolean),
// //     [product, productVariations]
// //   );

// //   console.log("PRODUCT:", product);
// //   console.log("VARIATIONS:", productVariations);
// //   console.log("ALL VARIANTS:", allVariants);

// //   const [regionOpen, setRegionOpen] = useState(false);
// //   const [search, setSearch] = useState("");
// //   const [regions, setRegions] = useState([]);
// //   const [selectedRegion, setSelectedRegion] = useState(null);
// //   const dropdownRef = useRef(null);

// //   const filteredRegions = regions.filter((region) =>
// //     region.toLowerCase().includes(search.toLowerCase())
// //   );

// //   const dispatch = useDispatch();
// //   const router = useRouter();
// //   const [selectedSlug, setSelectedSlug] = useState(router.query.slug);

// //   // handle skeleton loading state
// //   // const [pageLoading, setPageLoading] = useState(false);

// //   // useEffect(() => {
// //   //   const handleStart = () => setPageLoading(true);
// //   //   const handleComplete = () => setPageLoading(false);

// //   //   router.events.on("routeChangeStart", handleStart);
// //   //   router.events.on("routeChangeComplete", handleComplete);
// //   //   router.events.on("routeChangeError", handleComplete);

// //   //   return () => {
// //   //     router.events.off("routeChangeStart", handleStart);
// //   //     router.events.off("routeChangeComplete", handleComplete);
// //   //     router.events.off("routeChangeError", handleComplete);
// //   //   };
// //   // }, [router.events]);

// //   // update selectedSlug when slug changes in URL
// //   useEffect(() => {
// //     if (router.query.slug) {
// //       setSelectedSlug(router.query.slug);
// //     }
// //   }, [router.query.slug]);

// //   const [loading, setLoading] = useState(false);

// //   const handleAddToCart = () => {
// //     dispatch(
// //       addToCart({
// //         id: product._id,
// //         type: product.type,
// //         title: product.title,
// //         // game_tag: product.item,
// //         item_type_game: product.item_type,
// //         price: product.discountPrice,
// //         region: product.region,
// //         image: imgUrl,
// //         // add more if you want
// //       }),
// //     );
// //     toast.success("Added to cart!");
// //   };

// //   const handleBuyNow = () => {
// //     setLoading(true);
// //     dispatch(
// //       addToCart({
// //         id: product._id,
// //         type: product.type,
// //         title: product.title,
// //         // game_tag: product.item,
// //         item_type_game: product.item_type,
// //         price: product.discountPrice,
// //         region: product.region,
// //         image: imgUrl,
// //         // add more if you want
// //       }),
// //     );
// //     router.push("/checkout");
// //   };

// //   const { symbol } = useCurrency();

// //   // if (!product) return <div>Product not found.</div>;
// //   useEffect(() => {
// //     if (!product) {
// //       router.replace("/404"); // redirects to your custom 404 page
// //     }
// //   }, [product, router]);

// //   if (!product) return null;

// //   const imgUrl = product.image || "";
// //   const age = product.age?.url || "";
// //   const platform_icon_svg = product.platform_icon_image || "";

// //   const seo = product?.seo || {};

// //   const metaTitle =
// //     seo.metaTitle || product.title;

// //   const metaDescription =
// //     seo.metaDescription ||
// //     product.description?.slice(0, 160);

// //   const canonicalURL =
// //     seo.canonicalURL ||
// //     `https://keyzoo.com/product/${product.slug}`;

// //   // handle click outside for region dropdown
// //   useEffect(() => {
// //     function handleClickOutside(event) {
// //       if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
// //         setRegionOpen(false);
// //         setSearch("");
// //       }
// //     }

// //     document.addEventListener("mousedown", handleClickOutside);
// //     return () => {
// //       document.removeEventListener("mousedown", handleClickOutside);
// //     };
// //   }, []);

// //   // if (!product) return <div>Product not found.</div>;

// //   // const { attributes } = product;
// //   // const imageUrl = attributes?.image?.data?.attributes?.url
// //   //   ? `${process.env.NEXT_PUBLIC_STRAPI_IMAGE_URL}${attributes.image.data.attributes.url}`
// //   //   : null;

// //   //=======================================================================================//
// //   // this is comment out because i use cloudinery. if not clouninery then uncomment it.

// //   // const getStrapiMedia = (url) => {
// //   //   if (!url) return '';
// //   //   if (url.startsWith('http')) return url;
// //   //   return `${process.env.NEXT_PUBLIC_STRAPI_IMAGE_URL}${url}`;
// //   // };

// //   // const imgUrl = getStrapiMedia(
// //   //   product.image?.url,
// //   //   {
// //   //     width: 1600,
// //   //   }
// //   // );

// //   // const blurUrl = getStrapiMedia(
// //   //   product.image?.url,
// //   //   {
// //   //     blur: true,
// //   //   }
// //   // );

// //   //=======================================================================================//



// //   // const discountPercent = Math.round(
// //   //   100 - (product.price / product.discountPrice) * 100
// //   // );

// //   {
// //     /* this is fine but only work for products base proce only not veriation */
// //   }
// //   const discountPercent = Math.round(
// //     ((product.price - product.discountPrice) / product.price) * 100,
// //   );

// //   // If a variation is selected, use its price; otherwise fallback to product price
// //   // const basePrice = selectedVariation?.price ?? product.price;
// //   // const discountPrice = selectedVariation?.discountPrice ?? product.discountPrice;

// //   // const discountPercent =
// //   //   basePrice && discountPrice
// //   //     ? Math.round(((basePrice - discountPrice) / basePrice) * 100)
// //   //     : 0; // fallback to 0 if no discount

// //   const [expanded, setExpanded] = useState(false);

// //   // this will handle region change
// //   // useEffect(() => {
// //   //   if (!product) return;

// //   //   let regionSet = new Set();

// //   //   // current product
// //   //   if (product.region) {
// //   //     regionSet.add(product.region);
// //   //   }

// //   //   // region variations
// //   //   relatedRegionProducts.forEach((p) => {
// //   //     if (p.region) {
// //   //       regionSet.add(p.region);
// //   //     }
// //   //   });

// //   //   setRegions(Array.from(regionSet));
// //   //   setSelectedRegion(product.region);

// //   // }, [product, relatedRegionProducts]);

// //   useEffect(() => {
// //     if (!allVariants.length) return;

// //     const regionSet = new Set(allVariants.map((p) => p.region).filter(Boolean));

// //     setRegions(Array.from(regionSet));
// //     setSelectedRegion(product.region || null);
// //   }, [product, allVariants]);

// //   const handleRegionChange = (region) => {
// //     if (region === product.region) return;

// //     const currentEdition = product.var_title;

// //     const matched = allVariants.find(
// //       (p) =>
// //         p.region?.toLowerCase() === region.toLowerCase() &&
// //         p.var_title === currentEdition,
// //     );

// //     if (matched) {
// //       router.push(`/product/${matched.slug}`);
// //     } else {
// //       toast("This edition is not available in this region");
// //     }

// //     setRegionOpen(false);
// //   };

// //   const productSchema = {
// //     "@context": "https://schema.org",
// //     "@type": "Product",

// //     name: product.title,

// //     description:
// //       seo?.metaDescription ||
// //       product.title,

// //     image: imgUrl
// //       ? [imgUrl]
// //       : [],

// //     sku: product.slug,

// //     brand: {
// //       "@type": "Brand",
// //       name:
// //         product.platform?.title ||
// //         "Keyzoo",
// //     },

// //     offers: {
// //       "@type": "Offer",

// //       priceCurrency: "INR",

// //       price:
// //         product.price?.toString() ||
// //         "0",

// //       availability:
// //         "https://schema.org/InStock",

// //       url:
// //         `https://keyzoo.com/product/${product.slug}`,
// //     },
// //   };

// //   return (
// //     <>
// //       <Head>
// //         <title>
// //           {seo?.metaTitle || product.title}
// //         </title>

// //         <meta
// //           name="description"
// //           content={seo?.metaDescription || ""}
// //         />

// //         <meta
// //           name="keywords"
// //           content={seo?.keywords || ""}
// //         />

// //         <meta
// //           name="robots"
// //           content={seo?.metaRobots || "index,follow"}
// //         />

// //         {seo?.canonicalURL && (
// //           <link
// //             rel="canonical"
// //             href={seo.canonicalURL}
// //           />
// //         )}

// //         <meta
// //           property="og:title"
// //           content={seo?.metaTitle || product.title}
// //         />

// //         <meta
// //           property="og:description"
// //           content={seo?.metaDescription || ""}
// //         />

// //         <meta
// //           property="og:image"
// //           content={seo?.metaImage?.url || imgUrl}
// //         />

// //         <meta
// //           property="og:type"
// //           content="product"
// //         />

// //         <meta
// //           name="twitter:card"
// //           content="summary_large_image"
// //         />

// //         <meta
// //           name="twitter:title"
// //           content={seo?.metaTitle || product.title}
// //         />

// //         <meta
// //           name="twitter:description"
// //           content={seo?.metaDescription || ""}
// //         />

// //         <meta
// //           name="twitter:image"
// //           content={seo?.metaImage?.url || imgUrl}
// //         />

// //         <script
// //           type="application/ld+json"
// //           dangerouslySetInnerHTML={{
// //             __html: JSON.stringify(productSchema),
// //           }}
// //         />

// //       </Head>

// //       <div className="min-h-screen p-4 lg:p-6">
// //         <div className="max-w-[1500px] mx-auto">
// //           <DynamicBreadcrumb
// //             items={getProductBreadcrumbs({
// //               pathname: router.pathname,
// //               product,
// //             })}
// //           />
// //         </div>
// //         <div className="max-w-[1500px] mx-auto grid grid-cols-1 md:grid-cols-1 lg:grid-cols-[240px_1fr_320px] xl:grid-cols-[260px_1fr_360px] 2xl:grid-cols-[260px_1fr_380px] gap-4 lg:gap-6 xl:gap-8">
// //           {/* Left: Cover Image - Fixed width for laptop and up */}
// //           {/* Left: Cover Image */}
// //           <div className="w-full flex justify-center lg:justify-start">

// //             <div
// //               className="
// //       relative
// //       w-full
// //       max-w-[240px]
// //       lg:max-w-[220px]
// //       xl:max-w-[240px]
// //       2xl:max-w-[260px]
// //       flex-shrink-0
// //     "
// //             >

// //               <Image
// //                 src={imgUrl}
// //                 width={260}
// //                 height={360}
// //                 alt={product.title}
// //                 className="rounded-xl w-full h-auto"
// //                 priority
// //               />

// //               {product.stock_stetus && (
// //                 <span className="absolute top-2 right-2 bg-black/80 text-white text-sm px-2 py-1 rounded-lg capitalize">
// //                   {product.stockk_stetus}
// //                 </span>
// //               )}

// //             </div>

// //           </div>

// //           {/* Middle: Game Info - Flex column */}
// //           <div className="flex flex-col gap-2 w-full min-w-0 xl:mx-0">
// //             {" "}
// //             {/* mx-auto is the problem we need to fix it leater */}
// //             <h1
// //               title={product.title}
// //               className="text-lg lg:text-[18px] xl:text-[20px] font-bold leading-tight line-clamp-2 break-words">
// //               {product.title}
// //             </h1>
// //             {/* Tags + Ratings */}
// //             <div className="flex flex-wrap items-center gap-3 mt-2">
// //               <span className="bg-[#5539cc] px-3 py-1 text-xs rounded-full font-medium text-white uppercase">
// //                 {product.item_type}
// //               </span>
// //               <span className="bg-[#2a2a2a] px-3 py-1 text-xs rounded-full  font-medium text-white uppercase">
// //                 {product.item}
// //               </span>
// //               <div className="flex items-center gap-2 text-yellow-400 ml-0 sm:ml-2">
// //                 {/* <span className="w-[1px] h-[30px] bg-[#ffffff1a]"></span> */}
// //                 <span className="flex items-center justify-between">
// //                   <IoStarSharp className="text-xl" />
// //                   <IoStarSharp className="text-xl" />
// //                   <IoStarSharp className="text-xl" />
// //                   <IoStarSharp className="text-xl" />
// //                   <IoStarHalfSharp className="text-xl" />
// //                   {/* <IoMdStar className="text-2xl"/>
// //                   <IoMdStar className="text-2xl"/>
// //                   <IoMdStar className="text-2xl"/>
// //                   <IoMdStar className="text-2xl"/> */}
// //                 </span>
// //                 <span className="text-white">{product.rating} Ratings</span>
// //                 {/* ⭐⭐⭐⭐⭐ <span className="text-white">69 Ratings</span> */}
// //               </div>
// //             </div>

// //             {/* this is a devider for visual balance */}
// //             <div className="border-t border-neutral-800 mt-4"></div>

// //             {/* Feature Grid - 2 columns on laptop */}
// //             <div className="bg-[#171717] border border-white/10 rounded-2xl p-5">
// //               <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

// //                 {/* India Activation */}
// //                 <div className="flex items-start gap-3 w-full">
// //                   <div className="flex-shrink-0 h-[48px] w-[48px] border border-white/10 bg-white/5 dark:bg-[#1a1a1a] rounded-xl flex items-center justify-center">
// //                     {/* <SlCheck className="text-xl text-[#1cc54c]" /> */}
// //                     <svg className="w-[32px] h-[32px] text-blue-500 fill-current">
// //                       <use xlinkHref="/sprit/icons.svg#green-tick"></use>
// //                     </svg>
// //                   </div>
// //                   <div className="flex-1 min-w-0">
// //                     <p className="text-sm font-medium leading-5">
// //                       Can be activated in <strong>{product.region}</strong>
// //                     </p>
// //                     <a className="text-xs text-[#359dff] mt-1 inline-block">
// //                       Check Restrictions
// //                     </a>
// //                   </div>
// //                 </div>

// //                 {/* Region */}
// //                 <div className="flex items-start gap-3 w-full">
// //                   <div className="flex-shrink-0 h-[48px] w-[48px] border border-white/10 bg-white/5 dark:bg-[#1a1a1a] rounded-xl flex items-center justify-center">
// //                     {/* <FaGlobeAmericas className="text-xl text-[#359dff]" /> */}
// //                     <svg className="w-[32px] h-[32px] text-blue-500 fill-current">
// //                       <use xlinkHref="/sprit/icons.svg#blue-globe"></use>
// //                     </svg>
// //                   </div>
// //                   <div className="flex-1 min-w-0">
// //                     <p className="text-sm font-medium leading-5">
// //                       Region: <strong>{product.region}</strong>
// //                     </p>
// //                     <a className="text-xs text-[#359dff] mt-1 inline-block">
// //                       Check Region
// //                     </a>
// //                   </div>
// //                 </div>

// //                 {/* Platform */}
// //                 <div className="flex items-start gap-3 w-full">
// //                   <div className="flex-shrink-0 h-[48px] w-[48px] border border-white/10 bg-white/5 dark:bg-[#1a1a1a] rounded-xl flex items-center justify-center">
// //                     {/* <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32" fill="none">
// //                     <rect width="32" height="32" rx="8" fill="#FAA41A" />
// //                     <path d="M25.8815 18.6765H22.0481L21.4404 14.8549L19.1939 18.6497H18.7739C18.5188 18.2104 18.4179 17.5673 18.4179 17.1735C18.4179 16.5206 18.4648 15.8841 18.4648 15.0556C18.4648 13.9568 18.1418 13.367 17.28 13.1598V13.1273C19.1131 12.8724 19.9444 11.6595 19.9444 9.95193C19.9444 7.52591 18.3306 7 16.2156 7H10.525L8.12012 18.3882H11.1442L12.0193 14.2444H14.0294C15.1019 14.2444 15.5402 14.7691 15.5402 15.7732C15.5402 16.537 15.4606 17.1417 15.4606 17.7298C15.4606 17.9477 15.51 18.4535 15.6568 18.6497C15.6553 18.6497 17.8426 20.9562 17.8426 20.9562L15.9622 25L19.9844 22.6102L22.9816 24.9127L22.4221 21.0977L25.8815 18.6765ZM14.9332 12.1124H12.5296L13.1054 9.36687H15.3417C16.1379 9.36687 16.9661 9.57399 16.9661 10.5484C16.9661 11.7766 16.0228 12.1124 14.9332 12.1124Z" fill="black" />
// //                     <path d="M20.0264 21.9386L17.225 23.6018L18.5072 20.848L16.948 19.2058H19.512L21.1338 16.4658L21.573 19.233H24.1166L21.8235 20.8376L22.2332 23.6353L20.0264 21.9386Z" fill="white" />
// //                   </svg> */}
// //                     {platformIcons[product.platformIcons] ? (
// //                       <svg
// //                         className="w-[32px] h-[32px] text-blue-500 fill-current"
// //                         xmlns="http://www.w3.org/2000/svg"
// //                       >
// //                         <use href={platformIcons[product.platformIcons]} />
// //                       </svg>
// //                     ) : (
// //                       // <svg
// //                       //   className="w-[32px] h-[32px] text-gray-400 fill-current"
// //                       //   xmlns="http://www.w3.org/2000/svg"
// //                       // >
// //                       //   <use href="/sprit/icons.svg#unknown" />
// //                       // </svg>
// //                       <Image
// //                         src={platform_icon_svg}
// //                         alt="Platform Icon"
// //                         width={40}
// //                         height={40}
// //                       />
// //                     )}
// //                   </div>
// //                   <div className="flex-1 min-w-0">
// //                     <p className="text-sm font-medium leading-5">
// //                       Platform: <strong>{product.platform}</strong>
// //                     </p>
// //                     <a className="text-xs text-[#359dff] mt-1 inline-block">
// //                       Activation Guide
// //                     </a>
// //                   </div>
// //                 </div>

// //                 {/* Operating System */}
// //                 <div className="flex items-start gap-3 w-full">
// //                   <div className="flex-shrink-0 h-[48px] w-[48px] border border-white/10 bg-white/5 dark:bg-[#1a1a1a] rounded-xl flex items-center justify-center">
// //                     {/* <LuLaptopMinimalCheck className="text-xl text-[#359dff]" /> */}
// //                     <svg className="w-[32px] h-[32px] text-blue-500 fill-current">
// //                       <use xlinkHref="/sprit/icons.svg#screen-check"></use>
// //                     </svg>
// //                   </div>
// //                   <div className="flex-1 min-w-0">
// //                     <p className="text-sm font-medium leading-5">
// //                       Works on: <strong>{product.workPlatform}</strong>
// //                     </p>
// //                     <a className="text-xs text-[#359dff] mt-1 inline-block">
// //                       System Requirements
// //                     </a>
// //                   </div>
// //                 </div>

// //               </div>
// //             </div>

// //             <div className="border-t border-neutral-800"></div>

// //             {/* Region Selector */} {/* i will show it for dekstop only */}
// //             <div className="mt-">
// //               <div className="bg-[#171717] border border-white/10 rounded-2xl p-5 flex items-center gap-5">
// //                 <h3 className="text-sm font-semibold text-white mb-4">
// //                   Available Region
// //                 </h3>
// //                 <div ref={dropdownRef} className="relative w-[340px]">
// //                   {/* Trigger */}
// //                   <button
// //                     onClick={() => setRegionOpen(!regionOpen)}
// //                     // className="w-full bg-[#1a1a1a] border border-[#2e2e2e] text-white px-4 py-2 rounded-lg flex items-center justify-between h-[25px] lg:h-[50px]"
// //                     className="
// // w-full
// // h-[54px]
// // px-5
// // bg-[#111]
// // border
// // border-white/10
// // rounded-xl
// // flex
// // items-center
// // justify-between
// // hover:border-purple-500/40
// // transition-all
// // duration-300
// // "
// //                   >
// //                     {/* <div className="flex items-center gap-3">

// //                       <FaGlobeAmericas className="text-[#359dff] text-lg" />

// //                       <span className="font-medium">
// //                         {selectedRegion || "Select Region"}
// //                       </span>

// //                     </div> */}

// //                     <div className="flex items-center gap-3">
// //                       <RegionFlag region={selectedRegion} />
// //                       <span>{selectedRegion}</span>
// //                     </div>

// //                     <svg
// //                       className={`w-4 h-4 transition-transform ${regionOpen ? "rotate-180" : ""}`}
// //                       viewBox="0 0 24 24"
// //                       fill="none"
// //                       stroke="currentColor"
// //                       strokeWidth="2.5"
// //                     >
// //                       <path d="M6 9l6 6 6-6" />
// //                     </svg>
// //                   </button>

// //                   {/* Dropdown */}
// //                   {regionOpen && (
// //                     <div className="absolute z-50 mt-2 w-full bg-[#171717] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
// //                       {/* Search */}
// //                       <div className="p-3 border-b border-white/10">
// //                         <input
// //                           autoFocus
// //                           value={search}
// //                           onChange={(e) => setSearch(e.target.value)}
// //                           placeholder="Search region..."
// //                           className="w-full bg-[#1f1f1f] text-white text-sm px-3 py-2 rounded-md outline-none"
// //                         />
// //                       </div>

// //                       {/* Options */}
// //                       <div className="max-h-[220px] overflow-y-auto no-scrollbar">
// //                         {filteredRegions.length > 0 ? (
// //                           filteredRegions.map((region) => (
// //                             <button
// //                               key={region}
// //                               onClick={() => {
// //                                 handleRegionChange(region);
// //                                 setSearch("");
// //                               }}
// //                               className={`w-full text-left px-4 py-3 text-sm transition uppercase flex items-center gap-3
// //                     ${selectedRegion === region
// //                                   ? "bg-[#6b3bfc] text-white"
// //                                   : "text-white/90 hover:bg-white/5"
// //                                 }
// //                   `}
// //                             ><RegionFlag region={region} />
// //                               {region}
// //                               {/* {selectedRegion === region && (
// //                               <span className="text-green-400">✓</span>
// //                             )} */}
// //                             </button>
// //                           ))
// //                         ) : (
// //                           <div className="px-4 py-3 text-sm text-white/50">
// //                             No region found
// //                           </div>
// //                         )}
// //                       </div>
// //                     </div>
// //                   )}
// //                 </div>
// //               </div>
// //             </div>

// //             {/* <div className="border-t border-neutral-800 mt-3 lg:mt-4"></div> */}

// //           </div>

// //           {/* Right: Pricing Box - Shows on xl screens or as last column on lg */}
// //           {/* <div className="w-full md:w-[380px] bg-[#111111] rounded-2xl p-4 space-y-4 text-white"> */}
// //           <div className="w-full lg:max-w-[320px] xl:max-w-[360px] 2xl:max-w-[380px] mx-auto bg-gradient-to-br from-[#111] to-[#1a1a1a] p-4 rounded-2xl shadow-lg border border-neutral-800 mt-6 self-start sticky top-6">
// //             {/* <div className="
// // w-full
// // lg:max-w-[320px]
// // xl:max-w-[360px]
// // 2xl:max-w-[380px]
// // mx-auto
// // bg-gradient-to-br
// // from-[#111]
// // to-[#1a1a1a]
// // p-4
// // rounded-2xl
// // shadow-lg
// // border
// // border-neutral-800
// // mt-6
// // lg:mt-12
// // xl:mt-6
// // self-start
// // sticky
// // top-6
// // "> */}
// //             {/* Featured Offer */}
// //             <div>
// //               <p className="text-xs text-white/70 uppercase font-medium mb-1">
// //                 Featured Offer
// //               </p>
// //               <p className="text-xl lg:text-2xl font-bold">
// //                 {" "}
// //                 {symbol} {Number(product.discountPrice).toFixed(2)}
// //               </p>
// //               <div className="flex items-center gap-2 text-xs lg:text-sm text-white/60">
// //                 <span className="line-through">
// //                   {symbol} {product.price}
// //                 </span>
// //                 <span className="text-green-400 font-semibold">
// //                   ~ {discountPercent}% off
// //                 </span>
// //               </div>
// //             </div>

// //             {/* Buy with Plus */}
// //             <div className="bg-gradient-to-r from-[#2f1c4d] to-[#1d0e3e] rounded-lg p-3 mt-2.5">
// //               <p className="text-xs lg:text-sm text-white/70">
// //                 Buy with{" "}
// //                 <span className="text-purple-400 font-semibold">Keyzoo</span>
// //               </p>
// //               <p className="text-lg lg:text-xl font-bold">{product.plusprice}</p>
// //             </div>

// //             {/* Price note */}
// //             <p className="text-xs text-white/40 mt-2">PRICE NOT FINAL</p>

// //             {/* Buttons */}
// //             <div className="flex gap-3 mt-4">
// //               {/* Cart icon-only button */}
// //               {product.available ? (
// //                 <button
// //                   onClick={handleAddToCart}
// //                   className="cursor-pointer bg-neutral-800 p-2 lg:p-3 rounded-lg text-white flex items-center justify-center"
// //                 >
// //                   <MdOutlineAddShoppingCart className="text-xl lg:text-2xl" />
// //                 </button>
// //               ) : (
// //                 <button
// //                   disabled
// //                   className="select-none cursor-not-allowed bg-gray-400 p-2 lg:p-3 rounded-lg text-white flex items-center justify-center"
// //                 >
// //                   <MdOutlineAddShoppingCart className="text-xl lg:text-2xl" />
// //                 </button>
// //               )}

// //               {/* Buy Now full-width button */}
// //               {product.available ? (
// //                 <button
// //                   onClick={handleBuyNow}
// //                   disabled={loading}
// //                   className="cursor-pointer flex items-center justify-center gap-2 bg-[#814DE5] hover:bg-[#6C34D8] transition-colors text-white px-3 lg:px-4 py-2 lg:py-3 rounded-lg w-full font-semibold text-sm lg:text-base"
// //                 >
// //                   <RiShoppingBag3Fill className="text-xl lg:text-2xl" />
// //                   {loading ? "Processing..." : "Buy now"}
// //                 </button>
// //               ) : (
// //                 <button
// //                   disabled
// //                   className="select-none cursor-not-allowed flex items-center justify-center gap-2 bg-gray-400 text-white px-3 lg:px-4 py-2 lg:py-3 rounded-lg w-full font-semibold text-sm lg:text-base"
// //                 >
// //                   <RiShoppingBag3Fill className="text-xl lg:text-2xl" />
// //                   {loading ? "Processing..." : "Buy now"}
// //                 </button>
// //               )}
// //             </div>

// //             {/* Explore Plus */}
// //             <div className="bg-[#1d1d1d] rounded-xl p-3 flex items-center gap-2 mt-5 mb-5">
// //               <div className="border border-purple-600 px-2 py-0.5 rounded text-purple-400 text-xs lg:text-sm font-medium">
// //                 Keyzoo
// //               </div>
// //               <p className="text-xs lg:text-sm text-white font-medium">
// //                 Explore Our Platform
// //               </p>
// //             </div>

// //             {/* Feature Boxes */}
// //             <div className="grid grid-cols-3 gap-0 mt-3">
// //               {/* Instant Delivery */}
// //               <HoverCard title="Product code will be delivered instantly.">
// //                 <div className="bg-[#1e1e1e] px-3 py-2 lg:py-3 rounded-l-lg flex items-center justify-start gap-2">
// //                   <div className="">
// //                     {/* <AiFillThunderbolt className="text-lg lg:text-xl text-yellow-500" /> */}
// //                     <svg className="w-6 h-6 text-blue-500 fill-current">
// //                       <use xlinkHref="/sprit/icons.svg#thunder"></use>
// //                     </svg>
// //                   </div>
// //                   <span className="text-xs lg:text-sm text-white">
// //                     Instant Delivery
// //                   </span>
// //                 </div>
// //               </HoverCard>

// //               {/* 24/7 Support */}
// //               <HoverCard title="Get prompt assistance from our dedicated support team.">
// //                 <div className="bg-[#1e1e1e] px-3 py-2 lg:py-3 flex items-center justify-start gap-2">
// //                   <div className="">
// //                     {/* <MdSupportAgent className="text-xl lg:text-3xl text-[#1cc54c]" /> */}
// //                     <svg className="w-6 h-6 text-[#1cc54c] fill-current">
// //                       <use xlinkHref="/sprit/icons.svg#support-agent"></use>
// //                     </svg>
// //                   </div>
// //                   <span className="text-xs lg:text-sm text-white">
// //                     24/7 Support
// //                   </span>
// //                 </div>
// //               </HoverCard>

// //               {/* Verified Sellers */}
// //               <HoverCard title="Buy confidently from verified and reliable sellers.">
// //                 <div className="bg-[#1e1e1e] px-3 py-2 lg:py-3 rounded-r-lg flex items-center justify-start gap-2">
// //                   <div className="">
// //                     {/* <MdVerified className="text-xl lg:text-3xl text-[#359dff]" /> */}
// //                     <svg className="w-6 h-6">
// //                       <use xlinkHref="/sprit/icons.svg#verified-filled"></use>
// //                     </svg>
// //                   </div>
// //                   <span className="text-xs lg:text-sm text-white">
// //                     Verified Sellers
// //                   </span>
// //                 </div>
// //               </HoverCard>
// //             </div>
// //           </div>
// //         </div>

// //         {/* Edition Block */}
// //         {product.var_title && (<div className="
// // bg-[#171717]
// // border border-white/10
// // rounded-2xl
// // p-5
// // mt-6
// // max-w-[1500px]
// // mx-auto
// // w-full
// // ">
// //           {product.var_title && (
// //             <div className="bg-[#171717] border border-white/10 rounded-2xl p-5 mt-5 w-full">
// //               <h3 className="text-sm font-semibold text-white mb-4">
// //                 Available Editions
// //               </h3>

// //               <div className="flex flex-col sm:flex-row gap-3">
// //                 {uniqueEditions?.map((edition) => {
// //                   const isAvailable = edition.available; // or whatever field indicates availability

// //                   return (
// //                     <label
// //                       key={edition.slug}
// //                       className={`w-full sm:w-[180px] cursor-pointer select-none ${isAvailable ? "cursor-pointer" : "cursor-not-allowed opacity-60"}`}
// //                     >
// //                       <input
// //                         type="radio"
// //                         name="edition"
// //                         value={edition.slug}
// //                         className="peer sr-only"
// //                         checked={selectedSlug === edition.slug}
// //                         disabled={!isAvailable}
// //                         // onChange={() => {
// //                         //   setSelectedSlug(product.slug);
// //                         //   router.push(`/product/${product.slug}`);
// //                         // }}
// //                         onChange={() => {
// //                           if (!isAvailable) return;
// //                           if (edition.slug === selectedSlug) return;

// //                           const matched = allVariants.find(
// //                             (p) =>
// //                               p.var_title === edition.var_title &&
// //                               p.region?.toLowerCase() ===
// //                               selectedRegion?.toLowerCase(),
// //                           );

// //                           if (!matched) {
// //                             toast("This combination is not available");
// //                             return;
// //                           }

// //                           router.push(`/product/${matched.slug}`);
// //                         }}
// //                       />

// //                       <div
// //                         className={`p-4 rounded-xl border bg-[#1a1a1a] transition-all flex flex-col justify-between min-h-[90px]
// //                         ${!isAvailable
// //                             ? "border-gray-700 bg-[#111] text-white/40"
// //                             : selectedSlug === edition.slug
// //                               ? "border-purple-500 ring-2 ring-purple-500/40 scale-[1.02]"
// //                               : "border-[#2e2e2e] hover:border-purple-400"
// //                           }`}
// //                       >
// //                         {" "}
// //                         {/* className="p-3 rounded-xl border border-[#2e2e2e] bg-[#1a1a1a] peer-checked:border-purple-500" */}
// //                         <div className="flex items-center justify-between">
// //                           <span className="text-sm font-semibold text-white flex items-center gap-2">

// //                             <HoverCard title={edition.var_title}>
// //                               {edition.var_title}
// //                             </HoverCard>

// //                             {selectedSlug === edition.slug && isAvailable && (
// //                               <span className="text-green-400 text-xs">
// //                                 (Current)
// //                               </span>
// //                             )}

// //                             {!isAvailable && (
// //                               <span className="text-red-400 text-xs">
// //                                 (Out of stock)
// //                               </span>
// //                             )}
// //                           </span>{" "}
// //                           {/* <div className="w-4 h-4 rounded-full border-2 border-white/60 peer-checked:border-purple-500"></div> */}
// //                         </div>
// //                         <div className="mt-1 text-xs text-white/50 h-[16px]">
// //                           {isAvailable ? (
// //                             <>
// //                               from {symbol}
// //                               {edition.discountPrice}
// //                             </>
// //                           ) : (
// //                             "Unavailable"
// //                           )}
// //                         </div>
// //                       </div>
// //                     </label>
// //                   );
// //                 })}
// //               </div>
// //             </div>
// //           )}
// //         </div>)}

// //         {/* Image Gallery */}
// //         <div className="bg-[#1a1a1a] p-3 lg:p-4 rounded-xl mt-4 lg:mt-6 text-xs lg:text-sm border border-[#2a2a2a] max-w-[1500px] mx-auto">
// //           {/* <div className="flex flex-col lg:flex-row flex-wrap gap-2 xl:gap-5"> */}
// //           <Swiper
// //             spaceBetween={10}
// //             slidesPerView={1}
// //             breakpoints={{
// //               640: { slidesPerView: 2, spaceBetween: 15 },
// //               1024: { slidesPerView: 4, spaceBetween: 20 },
// //             }}
// //             navigation={true} // ✅ enable navigation
// //             modules={[Navigation]} // ✅ include navigation module
// //             className="w-full"
// //           >
// //             {product?.gallery?.map((img, index) => (
// //               <SwiperSlide key={index} className="flex justify-center">
// //                 <Image
// //                   // src={`${process.env.NEXT_PUBLIC_STRAPI_IMAGE_URL}${img.url}`}  // this is only for local strapi setup not cloudinary or other cdn
// //                   src={getStrapiMedia(img.url)}
// //                   alt={img.name || `Gallery image ${index + 1}`}
// //                   width={400}
// //                   height={300}
// //                   loading="lazy"
// //                   className="rounded-xl object-cover cursor-pointer hover:opacity-90 transition h-[250px] w-[400px]"
// //                 />
// //               </SwiperSlide>
// //             ))}
// //           </Swiper>

// //           {/* Custom Swiper arrows styling */}
// //           <style>{`
// //             .swiper-button-prev,
// //             .swiper-button-next {
// //               color: #ffffff; /* Tailwind's red-400 */
// //               background: transparent !important;
// //               padding: 12px;
// //               border-radius: 9999px;
// //               transition: background-color 0.3s;
// //             }
// //               .swiper-button-prev::after,
// //           .swiper-button-next::after {
// //             font-size: 22.5px !important;
// //             font-weight: bold;
// //           }
// //             .swiper-button-prev:hover,
// //             .swiper-button-next:hover {
// //               background-color: rgba(0, 0, 0, 0.7);
// //               color: #ffffff; /* Tailwind's yellow-400 */
// //             }
// //             `}</style>
// //           {/* </div> */}
// //         </div>

// //         {/* Important Notice */}
// //         {product.notice && (
// //           <>
// //             <div className="bg-[#1a1a1a] text-orange-500 p-3 lg:p-4 rounded-xl mt-4 lg:mt-6 text-xs lg:text-sm border border-[#2a2a2a] max-w-[1500px] mx-auto">
// //               <div className="flex flex-col lg:flex-row gap-1 lg:gap-2 xl:gap-5">
// //                 <div className="font-semibold text-orange-500 text-sm lg:text-base xl:text-lg">
// //                   {product.notice}
// //                 </div>
// //                 {/* <div className="font-semibold text-orange-500 text-sm lg:text-base xl:text-lg">
// //               Works only on PC. Activate the code on Rockstar Games Launcher.
// //             </div> */}
// //               </div>
// //             </div>
// //           </>
// //         )}

// //         {/* Product Description */}
// //         <div className="relative bg-[#1a1a1a] p-3 lg:p-4 rounded-xl mt-4 lg:mt-6 text-xs lg:text-sm border border-[#2a2a2a] max-w-[1500px] mx-auto">
// //           <div
// //             className={`
// //         transition-all duration-500 ease-in-out
// //         ${expanded ? "max-h-[5000px]" : "max-h-[260px] overflow-hidden"}
// //       `}
// //           >
// //             <h2 className="text-lg lg:text-xl font-bold mb-3 lg:mb-4 dark:text-white">
// //               Product description
// //             </h2>
// //             <div className="font-semibold mb-5 text-lg">{product.title}</div>

// //             {/* <div className="flex gap-3.5">
// //               {Tags.gametag_1 && (
// //                 <div className="rounded-2xl bg-[#2a2a2a] hover:bg-[#333] transition-all h-[35px] w-[100px] flex items-center justify-center">
// //                   {Tags.gametag_1}
// //                 </div>
// //               )}
// //               {Tags.gametag_2 && (
// //                 <div className="rounded-2xl bg-[#2a2a2a] hover:bg-[#333] transition-all h-[35px] w-[100px] flex items-center justify-center">
// //                   {Tags.gametag_2}
// //                 </div>
// //               )}
// //               {Tags.gametag_3 && (
// //                 <div className="rounded-2xl bg-[#2a2a2a] hover:bg-[#333] transition-all h-[35px] w-[100px] flex items-center justify-center">
// //                   {Tags.gametag_3}
// //                 </div>
// //               )}
// //               {Tags.gametag_4 && (
// //                 <div className="rounded-2xl bg-[#2a2a2a] hover:bg-[#333] transition-all h-[35px] w-[100px] flex items-center justify-center">
// //                   {Tags.gametag_4}
// //                 </div>
// //               )}
// //               {Tags.gametag_5 && (
// //                 <div className="rounded-2xl bg-[#2a2a2a] hover:bg-[#333] transition-all h-[35px] w-[100px] flex items-center justify-center">
// //                   {Tags.gametag_5}
// //                 </div>
// //               )}
// //               {Tags.gametag_6 && (
// //                 <div className="rounded-2xl bg-[#2a2a2a] hover:bg-[#333] transition-all h-[35px] w-[100px] flex items-center justify-center">
// //                   {Tags.gametag_6}
// //                 </div>
// //               )}
// //               {Tags.gametag_7 && (
// //                 <div className="rounded-2xl bg-[#2a2a2a] hover:bg-[#333] transition-all h-[35px] w-[100px] flex items-center justify-center">
// //                   {Tags.gametag_7}
// //                 </div>
// //               )}
// //               {Tags.gametag_8 && (
// //                 <div className="rounded-2xl bg-[#2a2a2a] hover:bg-[#333] transition-all h-[35px] w-[100px] flex items-center justify-center">
// //                   {Tags.gametag_8}
// //                 </div>
// //               )}
// //               {Tags.gametag_9 && (
// //                 <div className="rounded-2xl bg-[#2a2a2a] hover:bg-[#333] transition-all h-[35px] w-[100px] flex items-center justify-center">
// //                   {Tags.gametag_9}
// //                 </div>
// //               )}
// //               {Tags.gametag_10 && (
// //                 <div className="rounded-2xl bg-[#2a2a2a] hover:bg-[#333] transition-all h-[35px] w-[100px] flex items-center justify-center">
// //                   {Tags.gametag_10}
// //                 </div>
// //               )}
// //               {Tags.gametag_11 && (
// //                 <div className="rounded-2xl bg-[#2a2a2a] hover:bg-[#333] transition-all h-[35px] w-[100px] flex items-center justify-center">
// //                   {Tags.gametag_11}
// //                 </div>
// //               )}
// //               {Tags.gametag_12 && (
// //                 <div className="rounded-2xl bg-[#2a2a2a] hover:bg-[#333] transition-all h-[35px] w-[100px] flex items-center justify-center">
// //                   {Tags.gametag_12}
// //                 </div>
// //               )}
// //               {Tags.gametag_13 && (
// //                 <div className="rounded-2xl bg-[#2a2a2a] hover:bg-[#333] transition-all h-[35px] w-[100px] flex items-center justify-center">
// //                   {Tags.gametag_13}
// //                 </div>
// //               )}
// //               {Tags.gametag_14 && (
// //                 <div className="rounded-2xl bg-[#2a2a2a] hover:bg-[#333] transition-all h-[35px] w-[100px] flex items-center justify-center">
// //                   {Tags.gametag_14}
// //                 </div>
// //               )}
// //               {Tags.gametag_15 && (
// //                 <div className="rounded-2xl bg-[#2a2a2a] hover:bg-[#333] transition-all h-[35px] w-[100px] flex items-center justify-center">
// //                   {Tags.gametag_15}
// //                 </div>
// //               )}
// //             </div> */}

// //             <div className="flex gap-3.5">
// //               {Tags.map((tag) => (
// //                 <span
// //                   key={tag.id}
// //                   className="rounded-2xl bg-[#2a2a2a] hover:bg-[#333] transition-all h-[35px] w-[100px] flex items-center justify-center"
// //                 >
// //                   {tag.Tags}
// //                 </span>
// //               ))}
// //             </div>

// //             {/* <div className="mt-5"><p className="text-[0.875rem] text-[#bfbfbf] leading-[20px] text-justify">{product.description}</p></div> */}
// //             <div className="mt-5">
// //               <ReactMarkdown
// //                 components={{
// //                   h2: ({ node, ...props }) => (
// //                     <h2 className="text-md font-bold mt-6 mb-2" {...props} />
// //                   ), //importent but if you add h2 on heading description
// //                   strong: ({ node, ...props }) => (
// //                     <strong className="text-md font-bold text-white" {...props} />
// //                   ), //importent but if you add h2 on heading description
// //                   ul: ({ node, ...props }) => (
// //                     <ul className="list-disc pl-0" {...props} />
// //                   ), //importent
// //                   li: ({ node, ...props }) => <li className="mb-1" {...props} />, //importent
// //                   p: ({ node, ...props }) => (
// //                     <p
// //                       className="mb-2 leading-relaxed text-[#bfbfbf]"
// //                       {...props}
// //                     />
// //                   ), //importent
// //                 }}
// //               >
// //                 {product?.description}
// //               </ReactMarkdown>
// //             </div>

// //             {product.descriptionkey && (
// //               <>
// //                 <div className="mt-5 text-md font-bold">Key Features</div>

// //                 <div className="mt-2 text-[0.875rem] text-[#bfbfbf] leading-[20px] text-justify">
// //                   <div className="ml-8 justify-center">
// //                     <ReactMarkdown
// //                       components={{
// //                         h2: ({ node, ...props }) => (
// //                           <h2
// //                             className="text-md font-bold mt-6 mb-2"
// //                             {...props}
// //                           />
// //                         ), //importent but if you add h2 on heading description
// //                         strong: ({ node, ...props }) => (
// //                           <strong
// //                             className="text-md font-bold text-white"
// //                             {...props}
// //                           />
// //                         ), //importent but if you add h2 on heading description
// //                         ul: ({ node, ...props }) => (
// //                           <ul className="list-disc pl-0" {...props} />
// //                         ), //importent
// //                         li: ({ node, ...props }) => (
// //                           <li className="mb-1" {...props} />
// //                         ), //importent
// //                         p: ({ node, ...props }) => (
// //                           <p className="mb-2 leading-relaxed" {...props} />
// //                         ), //importent
// //                       }}
// //                     >
// //                       {product?.descriptionkey}
// //                     </ReactMarkdown>
// //                   </div>
// //                 </div>
// //               </>
// //             )}

// //             {product?.editiondescription && (
// //               <div>
// //                 <div className="mt-5 text-md font-bold">
// //                   {product?.editiontitle}
// //                 </div>

// //                 <div className="mt-2 text-[0.875rem] text-[#bfbfbf] leading-[20px] text-justify">
// //                   <div className="ml-8 justify-center">
// //                     <ReactMarkdown
// //                       components={{
// //                         h2: ({ node, ...props }) => (
// //                           <h2
// //                             className="text-md font-bold mt-6 mb-2"
// //                             {...props}
// //                           />
// //                         ), //importent but if you add h2 on heading description
// //                         strong: ({ node, ...props }) => (
// //                           <strong
// //                             className="text-md font-bold text-white"
// //                             {...props}
// //                           />
// //                         ), //importent but if you add h2 on heading description
// //                         ul: ({ node, ...props }) => (
// //                           <ul className="list-disc pl-0" {...props} />
// //                         ), //importent
// //                         li: ({ node, ...props }) => (
// //                           <li className="mb-1" {...props} />
// //                         ), //importent
// //                         p: ({ node, ...props }) => (
// //                           <p className="mb-2 leading-relaxed" {...props} />
// //                         ), //importent
// //                       }}
// //                     >
// //                       {product?.editiondescription}
// //                     </ReactMarkdown>
// //                   </div>
// //                 </div>
// //               </div>
// //             )}
// //           </div>

// //           {/* Fade gradient (only when collapsed) */}
// //           {!expanded && (
// //             // <div className="pointer-events-none absolute bottom-0 left-0 w-full h-16 bg-gradient-to-t from-[#1a1a1a] to-transparent" />
// //             <div
// //               className={`pointer-events-none absolute bottom-0 left-0 w-full h-28 bg-gradient-to-t from-[#1a1a1a] via-[#1a1a1a]/90 via-[#1a1a1a]/70 to-transparent transition-all duration-500 ease-in-out ${expanded ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0"}`}
// //             />
// //           )}

// //           {/* Toggle button */}
// //           <div className="relative z-10 flex justify-start">
// //             <button
// //               onClick={() => setExpanded(!expanded)}
// //               className="mt-4 text-[0.95rem] font-medium text-white/80 hover:text-white transition cursor-pointer"
// //             >
// //               {expanded ? "Read less" : "Read more"}
// //             </button>
// //           </div>
// //         </div>

// //         {/* System Requirements */}
// //         <div className="bg-[#1a1a1a] text-white p-4 lg:p-6 rounded-xl mt-4 lg:mt-6 border border-[#2a2a2a] text-xs lg:text-sm space-y-3 lg:space-y-4 max-w-[1500px] mx-auto">
// //           {/* System Tag */}
// //           <div className="flex items-center gap-2 mb-5.5">
// //             <span className="text-gray-400 text-[14px]">System :</span>
// //             <span className="bg-[#2f2f2f] text-white px-2 lg:px-3 py-1.5 rounded-[20px] text-[14px] font-medium cursor-pointer">
// //               {product.workPlatform}
// //             </span>
// //           </div>

// //           {/* Title */}
// //           <h2 className="font-semibold text-base lg:text-lg">
// //             Minimum System Requirements
// //           </h2>

// //           {/* Grid of specs */}
// //           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
// //             {/* OS */}
// //             <div className="flex items-start gap-2 lg:gap-3 max-w-[400px]">
// //               <span className="text-blue-500 text-base lg:text-lg">
// //                 <BsFillLaptopFill size={20} className="lg:w-6 lg:h-6" />
// //               </span>
// //               <div>
// //                 <p className="text-gray-400 font-medium">OS:</p>
// //                 <p className="text-white text-justify mt-2">
// //                   {minimumRequirements.os}
// //                 </p>
// //               </div>
// //             </div>

// //             {/* Processor */}
// //             <div className="flex items-start gap-2 lg:gap-3 max-w-[400px] tracking-tight">
// //               <span className="text-blue-500 text-base lg:text-lg">
// //                 <GiProcessor size={20} className="lg:w-6 lg:h-6" />
// //               </span>
// //               <div>
// //                 <p className="text-gray-400 font-medium">Processor:</p>
// //                 <p className="text-white text-justify mt-2">
// //                   {minimumRequirements.processor}
// //                 </p>
// //               </div>
// //             </div>

// //             {/* Memory */}
// //             <div className="flex items-start gap-2 lg:gap-3 max-w-[400px] tracking-tight">
// //               <span className="text-blue-500 text-base lg:text-lg">
// //                 <FaMemory size={20} className="lg:w-6 lg:h-6" />
// //               </span>
// //               <div>
// //                 <p className="text-gray-400 font-medium">Memory:</p>
// //                 <p className="text-white text-justify mt-2">
// //                   {minimumRequirements.memory}
// //                 </p>
// //               </div>
// //             </div>

// //             {/* Graphics */}
// //             <div className="flex items-start gap-2 lg:gap-3 max-w-[400px] tracking-tight">
// //               <span className="text-blue-500 text-base lg:text-lg">
// //                 <PiGraphicsCard size={20} className="lg:w-6 lg:h-6" />
// //               </span>
// //               <div>
// //                 <p className="text-gray-400 font-medium">Graphics:</p>
// //                 <p className="text-white text-justify mt-2">
// //                   {minimumRequirements.graphics}
// //                 </p>
// //               </div>
// //             </div>

// //             {/* Storage */}
// //             <div className="flex items-start gap-2 lg:gap-3 max-w-[400px] tracking-tight">
// //               <span className="text-blue-500 text-base lg:text-lg">
// //                 <MdSdStorage size={20} className="lg:w-6 lg:h-6" />
// //               </span>
// //               <div>
// //                 <p className="text-gray-400 font-medium">Storage:</p>
// //                 <p className="text-white text-justify mt-2">
// //                   {minimumRequirements.storage}
// //                 </p>
// //               </div>
// //             </div>

// //             {/* Sound Card */}
// //             {minimumRequirements.sound && (
// //               <div className="flex items-start gap-2 lg:gap-3 max-w-[400px] tracking-tight">
// //                 <span className="text-blue-500 text-base lg:text-lg">
// //                   <BsPciCardSound size={20} className="lg:w-6 lg:h-6" />
// //                 </span>
// //                 <div>
// //                   <p className="text-gray-400 font-medium">Sound Card:</p>
// //                   <p className="text-white text-justify mt-2">
// //                     {minimumRequirements.sound}
// //                   </p>
// //                 </div>
// //               </div>
// //             )}

// //             {/* Additional Notes */}
// //             {minimumRequirements.additional_notes && (
// //               <div className="flex items-start gap-2 lg:gap-3 max-w-[400px] tracking-tight">
// //                 <span className="text-blue-500 text-base lg:text-lg">
// //                   <FaNoteSticky size={20} className="lg:w-6 lg:h-6" />
// //                 </span>
// //                 <div>
// //                   <p className="text-gray-400 font-medium">Additional Notes:</p>
// //                   <p className="text-white text-justify mt-2">
// //                     {minimumRequirements.additional_notes}
// //                   </p>
// //                 </div>
// //               </div>
// //             )}
// //           </div>

// //           <div>
// //             <h2 className="font-semibold text-base lg:text-lg mt-8 lg:mt-10">
// //               Recomended System Requirements
// //             </h2>

// //             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6 mt-4 lg:mt-5 mb-4 lg:mb-5">
// //               {/* OS */}
// //               <div className="flex items-start gap-2 lg:gap-3 max-w-[400px]">
// //                 <span className="text-blue-500 text-base lg:text-lg">
// //                   <BsFillLaptopFill size={20} className="lg:w-6 lg:h-6" />
// //                 </span>
// //                 <div>
// //                   <p className="text-gray-400 font-medium">OS:</p>
// //                   <p className="text-white text-justify mt-2">
// //                     {recommendedRequirements.os}
// //                   </p>
// //                 </div>
// //               </div>

// //               {/* Processor */}
// //               <div className="flex items-start gap-2 lg:gap-3 max-w-[400px] tracking-tight">
// //                 <span className="text-blue-500 text-base lg:text-lg">
// //                   <GiProcessor size={20} className="lg:w-6 lg:h-6" />
// //                 </span>
// //                 <div>
// //                   <p className="text-gray-400 font-medium">Processor:</p>
// //                   <p className="text-white text-justify mt-2">
// //                     {recommendedRequirements.processor}
// //                   </p>
// //                 </div>
// //               </div>

// //               {/* Memory */}
// //               <div className="flex items-start gap-2 lg:gap-3 max-w-[400px] tracking-tight">
// //                 <span className="text-blue-500 text-base lg:text-lg">
// //                   <FaMemory size={20} className="lg:w-6 lg:h-6" />
// //                 </span>
// //                 <div>
// //                   <p className="text-gray-400 font-medium">Memory:</p>
// //                   <p className="text-white text-justify mt-2">
// //                     {recommendedRequirements.memory}
// //                   </p>
// //                 </div>
// //               </div>

// //               {/* Graphics */}
// //               <div className="flex items-start gap-2 lg:gap-3 max-w-[400px] tracking-tight">
// //                 <span className="text-blue-500 text-base lg:text-lg">
// //                   <PiGraphicsCard size={20} className="lg:w-6 lg:h-6" />
// //                 </span>
// //                 <div>
// //                   <p className="text-gray-400 font-medium">Graphics:</p>
// //                   <p className="text-white text-justify mt-2">
// //                     {recommendedRequirements.graphics}
// //                   </p>
// //                 </div>
// //               </div>

// //               {/* Storage */}
// //               <div className="flex items-start gap-2 lg:gap-3 max-w-[400px] tracking-tight">
// //                 <span className="text-blue-500 text-base lg:text-lg">
// //                   <MdSdStorage size={20} className="lg:w-6 lg:h-6" />
// //                 </span>
// //                 <div>
// //                   <p className="text-gray-400 font-medium">Storage:</p>
// //                   <p className="text-white text-justify mt-2">
// //                     {recommendedRequirements.storage}
// //                   </p>
// //                 </div>
// //               </div>

// //               {/* Sound Card */}

// //               {recommendedRequirements.sound && (
// //                 <div className="flex items-start gap-2 lg:gap-3 max-w-[400px] tracking-tight">
// //                   <span className="text-blue-500 text-base lg:text-lg">
// //                     <BsPciCardSound size={20} className="lg:w-6 lg:h-6" />
// //                   </span>
// //                   <div>
// //                     <p className="text-gray-400 font-medium">Sound Card:</p>
// //                     <p className="text-white text-justify mt-2">
// //                       {recommendedRequirements.sound}
// //                     </p>
// //                   </div>
// //                 </div>
// //               )}

// //               {/* Additional Notes */}
// //               {recommendedRequirements.additional_notes && (
// //                 <div className="flex items-start gap-2 lg:gap-3 max-w-[400px] tracking-tight">
// //                   <span className="text-blue-500 text-base lg:text-lg">
// //                     <FaNoteSticky size={20} className="lg:w-6 lg:h-6" />
// //                   </span>
// //                   <div>
// //                     <p className="text-gray-400 font-medium">Additional Notes:</p>
// //                     <p className="text-white text-justify mt-2">
// //                       {recommendedRequirements.additional_notes}
// //                     </p>
// //                   </div>
// //                 </div>
// //               )}
// //             </div>
// //           </div>
// //         </div>

// //         {/* Other details */}
// //         <div className="bg-[#1a1a1a] text-white p-4 lg:p-6 rounded-xl mt-4 lg:mt-8 border border-[#2a2a2a] text-xs lg:text-sm space-y-3 lg:space-y-4 max-w-[1500px] mx-auto">
// //           {/* Section Title */}
// //           <h2 className="text-sm lg:text-base font-semibold">Other details</h2>

// //           {/* Grid for metadata */}
// //           <div className="flex justify-around md:grid-cols-4 gap-4 lg:gap-6">
// //             <div>
// //               <p className="text-gray-400 mb-1">Release date</p>
// //               <p className="text-white">{product.releaseDate}</p>
// //             </div>
// //             <div>
// //               <p className="text-gray-400 mb-1">Publishers</p>
// //               <p className="text-white">{product.publisher}</p>
// //             </div>
// //             <div>
// //               <p className="text-gray-400 mb-1">Developers</p>
// //               <p className="text-white">{product.developer}</p>
// //             </div>
// //             <div>
// //               <p className="text-gray-400 mb-1">Age rating</p>
// //               <Image
// //                 width={6}
// //                 height={6}
// //                 src={age}
// //                 alt="18+"
// //                 className="w-8 h-8"
// //               />
// //             </div>
// //           </div>

// //           {/* Divider */}
// //           {/* {product?.language && ( */}
// //           <>
// //             <hr className="border-[#333]" />

// //             {/* Languages */}
// //             {/* Languages - Only render if language data exists */}
// //             <h2 className="text-sm lg:text-base font-semibold">
// //               Languages Support
// //             </h2>
// //             {/* <div> */}

// //             {Interface.interface && (
// //               <>
// //                 <div>
// //                   <p className="text-white">
// //                     <div className="text-gray-400 mb-1 text-[16px]">
// //                       Interface :{" "}
// //                     </div>
// //                     {Interface.interface}
// //                   </p>
// //                 </div>

// //                 <hr className="border-[#333]" />
// //               </>
// //             )}
// //             {Audio.audio && (
// //               <>
// //                 <div>
// //                   <p className="text-white">
// //                     <div className="text-gray-400 mb-1 text-[16px]">
// //                       Full Audio :{" "}
// //                     </div>
// //                     {Audio.audio}
// //                   </p>
// //                 </div>

// //                 <hr className="border-[#333]" />
// //               </>
// //             )}
// //             {Subtitles.subtitles && (
// //               <>
// //                 <div>
// //                   <p className="text-white">
// //                     <div className="text-gray-400 mb-1 text-[16px]">
// //                       Subtitles :{" "}
// //                     </div>
// //                     {Subtitles.subtitles}
// //                   </p>
// //                 </div>
// //               </>
// //             )}

// //             {/* </div> */}
// //           </>
// //           {/* )} */}
// //         </div>

// //         <div className="
// // fixed
// // bottom-0
// // left-0
// // right-0
// // z-50
// // xl:hidden
// // bg-[#111]
// // border-t
// // border-[#2a2a2a]
// // p-3
// // ">
// //           <div className="flex justify-between mb-2">
// //             <span className="font-bold">
// //               ₹{product.discountPrice}
// //             </span>

// //             <span className="text-white/60 line-through">
// //               ₹{product.price}
// //             </span>
// //           </div>

// //           <button
// //             onClick={handleAddToCart}
// //             className="
// //     w-full
// //     bg-[#814DE5]
// //     py-3
// //     rounded-lg
// //     font-semibold
// //     "
// //           >
// //             Add to cart
// //           </button>
// //         </div>

// //       </div >
// //     </>
// //   );
// // }

// import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// import Head from "next/head";
// import dynamic from "next/dynamic";
// import Image from "next/image";
// import { useRouter } from "next/router";
// import { useDispatch } from "react-redux";
// import { toast } from "sonner";
// import { ShoppingBag, ShoppingCart, Star, StarHalf } from "lucide-react";
// import useCurrency from "@/hook/useCurrency";
// import { addToCart } from "@/store/cartSlice";
// import DynamicBreadcrumb from "@/components/DynamicBreadcrumb";
// import HoverCard from "@/components/HoverCard";
// import { getProductBreadcrumbs } from "@/lib/breadcrumbs";
// import { platformIcons } from "@/lib/platformIcons";
// import { EditionPicker, RegionSelector } from "@/components/product/ProductPickers";
// import {
//   OtherDetails,
//   ProductDescription,
//   SystemRequirements,
//   hasRequirements,
// } from "@/components/product/ProductDetails";
// import WishlistButton from "@/components/product/WishlistButton";
// import { CARD, FOCUS, LINK, SECTION, SpriteIcon, formatPrice } from "@/components/product/shared";

// // Swiper + its CSS only load when the gallery is about to scroll into view
// const ProductGallery = dynamic(() => import("@/components/product/ProductGallery"), {
//   ssr: false,
//   loading: () => <div className="h-[250px] animate-pulse rounded-xl bg-gray-200 dark:bg-white/5" />,
// });

// const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
// const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://keyzoo.com").replace(/\/$/, "");
// const FALLBACK_IMAGE = "/keyzoo-fallback.png";

// /* -------------------------------------------------------------------------- */
// /*  Server                                                                     */
// /* -------------------------------------------------------------------------- */

// // Variations only need the fields the pickers use. Sending whole variation
// // records (descriptions, requirements, galleries) bloats the page's JSON payload.
// // `?? null` is required: Next can't serialize `undefined` in props.
// const slimVariation = (v) => ({
//   slug: v.slug ?? null,
//   region: v.region ?? null,
//   var_title: v.var_title ?? null,
//   available: Boolean(v.available),
//   price: v.price ?? null,
//   discountPrice: v.discountPrice ?? null,
// });

// export async function getServerSideProps({ params, res }) {
//   const response = await fetch(`${API_URL}/products/${encodeURIComponent(params.slug)}`, {
//     signal: AbortSignal.timeout(8000),
//   });

//   if (response.status === 404) return { notFound: true };

//   // Any other failure is a real error (500), not a "page doesn't exist".
//   // Returning 404 here would tell search engines to drop the page during an outage.
//   if (!response.ok) {
//     throw new Error(`Product API request failed with status ${response.status}`);
//   }

//   const { data } = await response.json();
//   if (!data?.product) return { notFound: true };

//   res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");

//   return {
//     props: {
//       product: data.product,
//       variations: (data.variations || []).map(slimVariation),
//     },
//   };
// }

// /* -------------------------------------------------------------------------- */
// /*  Small helpers                                                              */
// /* -------------------------------------------------------------------------- */

// // A default parameter only covers `undefined`; the API sends `null` for empty fields
// const plainText = (md) =>
//   String(md ?? "").replace(/[#*_`>[\]()]/g, "").replace(/\s+/g, " ").trim();

// const sameEdition = (a, b) => (a.var_title ?? null) === (b.var_title ?? null);

// // Render children only once the placeholder is near the viewport
// function LazyMount({ children, minHeight = 0, rootMargin = "400px" }) {
//   const ref = useRef(null);
//   const [visible, setVisible] = useState(false);

//   useEffect(() => {
//     if (visible) return;
//     const el = ref.current;
//     if (!el) return;

//     if (!("IntersectionObserver" in window)) {
//       setVisible(true);
//       return;
//     }

//     const io = new IntersectionObserver(
//       ([entry]) => {
//         if (entry.isIntersecting) {
//           setVisible(true);
//           io.disconnect();
//         }
//       },
//       { rootMargin }
//     );
//     io.observe(el);
//     return () => io.disconnect();
//   }, [visible, rootMargin]);

//   return (
//     <div ref={ref} style={{ minHeight: visible ? undefined : minHeight }}>
//       {visible ? children : null}
//     </div>
//   );
// }

// function PlatformIcon({ product }) {
//   const sprite = platformIcons[product.platformIcons];

//   if (sprite) {
//     return (
//       <svg className="h-8 w-8 fill-current text-blue-500" aria-hidden="true">
//         <use href={sprite} />
//       </svg>
//     );
//   }
//   if (product.platform_icon_image) {
//     return <Image src={product.platform_icon_image} alt="" width={40} height={40} />;
//   }
//   return null;
// }

// const ICON_BOX = "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5";

// const TRUST_BADGES = [
//   {
//     id: "thunder",
//     iconClass: "h-6 w-6 text-blue-500",
//     label: "Instant Delivery",
//     hint: "Product code will be delivered instantly.",
//     radius: "rounded-l-lg",
//   },
//   {
//     id: "support-agent",
//     iconClass: "h-6 w-6 text-[#1cc54c]",
//     label: "24/7 Support",
//     hint: "Get prompt assistance from our dedicated support team.",
//     radius: "",
//   },
//   {
//     id: "verified-filled",
//     iconClass: "h-6 w-6 text-blue-500",
//     label: "Verified Sellers",
//     hint: "Buy confidently from verified and reliable sellers.",
//     radius: "rounded-r-lg",
//   },
// ];

// /* -------------------------------------------------------------------------- */
// /*  Page                                                                       */
// /* -------------------------------------------------------------------------- */

// export default function ProductPage({ product, variations }) {

//   const router = useRouter();
//   const dispatch = useDispatch();
//   const { symbol } = useCurrency();
//   const [buying, setBuying] = useState(false);

//   const available = Boolean(product.available);
//   const imgUrl = product.image || FALLBACK_IMAGE;

//   /* ---- prices -------------------------------------------------------------- */

//   const price = Number(product.price) || 0;
//   const salePrice = Number(product.discountPrice) > 0 ? Number(product.discountPrice) : price;
//   const discountPercent = price > salePrice ? Math.round((1 - salePrice / price) * 100) : 0;

//   /* ---- editions + regions (derived, no extra state) ------------------------ */

//   const variants = useMemo(() => [product, ...variations], [product, variations]);

//   // one card per edition title, in the current region (current product wins ties)
//   const editions = useMemo(() => {
//     const byTitle = new Map();
//     for (const v of variants) {
//       if (!v.var_title) continue;
//       if (v.region?.toLowerCase() !== product.region?.toLowerCase()) continue;
//       if (!byTitle.has(v.var_title)) byTitle.set(v.var_title, v);
//     }
//     return [...byTitle.values()];
//   }, [variants, product.region]);

//   // every region, pointing at the same edition in that region when it exists
//   const regionOptions = useMemo(() => {
//     const regions = [...new Set(variants.map((v) => v.region).filter(Boolean))];

//     return regions.map((region) => {
//       const matches = variants.filter(
//         (v) => v.region?.toLowerCase() === region.toLowerCase() && sameEdition(v, product)
//       );
//       const target = matches.find((v) => v.available) ?? matches[0];
//       return { region, slug: target?.slug ?? null, disabled: !target };
//     });
//   }, [variants, product]);

//   const goTo = useCallback(
//     (slug) => router.push(`/product/${slug}`, undefined, { scroll: false }),
//     [router]
//   );
//   const prefetch = useCallback((slug) => router.prefetch(`/product/${slug}`), [router]);

//   const onRegionSelect = useCallback(
//     (option) => option.slug && option.slug !== product.slug && goTo(option.slug),
//     [goTo, product.slug]
//   );

//   /* ---- cart ---------------------------------------------------------------- */

//   const addCurrentToCart = () =>
//     dispatch(
//       addToCart({
//         id: product._id ?? product.id,
//         type: product.type,
//         title: product.title,
//         item_type_game: product.item_type,
//         price: salePrice,
//         region: product.region,
//         image: imgUrl,
//       })
//     );

//   const handleAddToCart = () => {
//     if (!available) return;
//     addCurrentToCart();
//     toast.success("Added to cart!");
//   };

//   const handleBuyNow = async () => {
//     if (!available || buying) return;

//     setBuying(true);
//     addCurrentToCart();
//     try {
//       await router.push("/checkout");
//     } finally {
//       setBuying(false); // never leave the button stuck on "Processing…"
//     }
//   };

//   /* ---- SEO ----------------------------------------------------------------- */

//   const seo = product.seo || {};
//   const metaTitle = seo.metaTitle || product.title;
//   const metaDescription = seo.metaDescription || plainText(product.description).slice(0, 160);
//   const canonical = seo.canonicalURL || `${SITE_URL}/product/${product.slug}`;
//   const ogImage = seo.metaImage?.url || product.image || "";

//   const productSchema = {
//     "@context": "https://schema.org",
//     "@type": "Product",
//     name: product.title,
//     description: metaDescription || product.title,
//     image: ogImage ? [ogImage] : [],
//     sku: product.slug,
//     brand: { "@type": "Brand", name: product.platform || "Keyzoo" },
//     offers: {
//       "@type": "Offer",
//       priceCurrency: "INR",
//       price: String(salePrice),
//       availability: available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
//       url: canonical,
//     },
//   };
//   // "<" is escaped so a title can never close the <script> tag
//   const jsonLd = JSON.stringify(productSchema).replace(/</g, "\\u003c");

//   /* ---- info rows ----------------------------------------------------------- */

//   const features = [
//     product.region && {
//       key: "activate",
//       icon: <SpriteIcon id="green-tick" />,
//       text: (
//         <>
//           Can be activated in <strong className="capitalize">{product.region}</strong>
//         </>
//       ),
//       label: "Check Restrictions",
//       href: "#region-selector",
//     },
//     product.region && {
//       key: "region",
//       icon: <SpriteIcon id="blue-globe" />,
//       text: (
//         <>
//           Region: <strong className="capitalize">{product.region}</strong>
//         </>
//       ),
//       label: "Check Region",
//       href: "#region-selector",
//     },
//     product.platform && {
//       key: "platform",
//       icon: <PlatformIcon product={product} />,
//       text: (
//         <>
//           Platform: <strong className="capitalize">{product.platform}</strong>
//         </>
//       ),
//       label: "Activation Guide",
//       href: "#product-description",
//     },
//     product.workPlatform && {
//       key: "works-on",
//       icon: <SpriteIcon id="screen-check" />,
//       text: (
//         <>
//           Works on: <strong className="capitalize">{product.workPlatform}</strong>
//         </>
//       ),
//       label: hasRequirements(product) ? "System Requirements" : null,
//       href: "#system-requirements",
//     },
//   ].filter(Boolean);

//   const stockStatus = product.stock_stetus ?? product.stock_status;
//   const gallery = Array.isArray(product.gallery) ? product.gallery : [];

//   /* ---- render -------------------------------------------------------------- */

//   return (
//     <>
//       <Head>
//         <title>{metaTitle}</title>
//         <meta name="description" content={metaDescription} />
//         {seo.keywords && <meta name="keywords" content={seo.keywords} />}
//         <meta name="robots" content={seo.metaRobots || "index,follow"} />
//         <link rel="canonical" href={canonical} />

//         <meta property="og:title" content={metaTitle} />
//         <meta property="og:description" content={metaDescription} />
//         <meta property="og:type" content="product" />
//         <meta property="og:url" content={canonical} />
//         {ogImage && <meta property="og:image" content={ogImage} />}

//         <meta name="twitter:card" content="summary_large_image" />
//         <meta name="twitter:title" content={metaTitle} />
//         <meta name="twitter:description" content={metaDescription} />
//         {ogImage && <meta name="twitter:image" content={ogImage} />}

//         <script
//           key="product-jsonld"
//           type="application/ld+json"
//           dangerouslySetInnerHTML={{ __html: jsonLd }}
//         />
//       </Head>

//       <div className="min-h-screen p-4 pb-28 text-white lg:p-6 lg:pb-6">
//         <div className="mx-auto max-w-[1500px]">
//           <DynamicBreadcrumb
//             items={getProductBreadcrumbs({ pathname: router.pathname, product })}
//           />
//         </div>

//         <div className="mx-auto grid max-w-[1500px] grid-cols-1 gap-4 lg:grid-cols-[240px_1fr_320px] lg:gap-6 xl:grid-cols-[260px_1fr_360px] xl:gap-8 2xl:grid-cols-[260px_1fr_380px]">
//           {/* Cover */}
//           <div className="flex w-full justify-center lg:justify-start">
//             <div className="relative w-full max-w-[240px] shrink-0 lg:max-w-[220px] xl:max-w-[240px] 2xl:max-w-[260px]">
//               <Image
//                 src={imgUrl}
//                 width={260}
//                 height={360}
//                 sizes="(max-width: 1024px) 240px, 260px"
//                 alt={product.title}
//                 priority
//                 className="h-auto w-full rounded-xl"
//               />
//               {stockStatus && (
//                 <span className="absolute right-2 top-2 rounded-lg bg-black/80 px-2 py-1 text-sm capitalize text-white">
//                   {stockStatus}
//                 </span>
//               )}
//             </div>
//           </div>

//           {/* Info */}
//           <div className="flex w-full min-w-0 flex-col gap-2">
//             <div className="flex items-start gap-3">
//               <h1
//                 title={product.title}
//                 className="line-clamp-2 min-w-0 flex-1 break-words text-lg font-bold leading-tight lg:text-[18px] xl:text-[20px]"
//               >
//                 {product.title}
//               </h1>
//               <WishlistButton product={product} />
//             </div>

//             <div className="mt-2 flex flex-wrap items-center gap-3">
//               {product.item_type && (
//                 <span className="rounded-full bg-[#5539cc] px-3 py-1 text-xs font-medium uppercase text-white">
//                   {product.item_type}
//                 </span>
//               )}
//               {product.item && (
//                 <span className="rounded-full bg-gray-200 px-3 py-1 text-xs font-medium uppercase text-gray-800 dark:bg-[#2a2a2a] dark:text-white">
//                   {product.item}
//                 </span>
//               )}
//               {product.rating != null && (
//                 <div className="flex items-center gap-2 text-yellow-500 sm:ml-2">
//                   <span className="flex" aria-hidden="true">
//                     {[0, 1, 2, 3].map((i) => (
//                       <Star key={i} className="h-5 w-5 fill-current" />
//                     ))}
//                     <StarHalf className="h-5 w-5 fill-current" />
//                   </span>
//                   <span className="text-gray-900 text-white">{product.rating} Ratings</span>
//                 </div>
//               )}
//             </div>

//             <div className="mt-4 border-t border-[#262626]" />

//             {features.length > 0 && (
//               <div className={`${CARD} p-5`}>
//                 <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
//                   {features.map((f) => (
//                     <div key={f.key} className="flex w-full items-start gap-3">
//                       <div className={ICON_BOX}>{f.icon}</div>
//                       <div className="min-w-0 flex-1">
//                         <p className="text-sm font-medium leading-5">{f.text}</p>
//                         {f.label && (
//                           <a href={f.href} className={`mt-1 inline-block ${LINK}`}>
//                             {f.label}
//                           </a>
//                         )}
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             )}

//             {regionOptions.length > 0 && (
//               <RegionSelector
//                 currentRegion={product.region}
//                 options={regionOptions}
//                 onSelect={onRegionSelect}
//               />
//             )}
//           </div>

//           {/* Buy box */}
//           <aside className="mx-auto w-full self-start rounded-2xl border p-4 shadow-lg border-neutral-800 bg-gradient-to-br from-[#111] to-[#1a1a1a] lg:sticky lg:top-32 lg:max-w-[320px] xl:max-w-[360px] 2xl:max-w-[380px]">
//             <p className="mb-1 text-xs font-medium uppercase text-gray-500 dark:text-white/70">
//               Featured offer
//             </p>
//             <p className="text-xl font-bold lg:text-2xl">
//               {symbol} {formatPrice(salePrice)}
//             </p>
//             {discountPercent > 0 && (
//               <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-white/60 lg:text-sm">
//                 <span className="line-through">
//                   {symbol} {formatPrice(price)}
//                 </span>
//                 <span className="font-semibold text-green-600 dark:text-green-400">
//                   ~ {discountPercent}% off
//                 </span>
//               </div>
//             )}

//             {product.plusprice && (
//               <div className="mt-2.5 rounded-lg bg-violet-100 p-3 dark:bg-gradient-to-r dark:from-[#2f1c4d] dark:to-[#1d0e3e]">
//                 <p className="text-xs text-gray-600 dark:text-white/70 lg:text-sm">
//                   Buy with <span className="font-semibold text-purple-600 dark:text-purple-400">Keyzoo</span>
//                 </p>
//                 <p className="text-lg font-bold lg:text-xl">
//                   {Number.isFinite(Number(product.plusprice))
//                     ? `${symbol} ${formatPrice(product.plusprice)}`
//                     : product.plusprice}
//                 </p>
//               </div>
//             )}

//             <p className="mt-2 text-xs text-gray-400 dark:text-white/40">PRICE NOT FINAL</p>

//             {!available && (
//               <p className="mt-3 rounded-lg bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-600 dark:text-red-400">
//                 Out of stock
//               </p>
//             )}

//             <div className="mt-4 flex gap-3">
//               <button
//                 type="button"
//                 onClick={handleAddToCart}
//                 disabled={!available}
//                 aria-label="Add to cart"
//                 className={`flex items-center justify-center rounded-lg p-2 text-white lg:p-3 ${FOCUS} ${available
//                   ? "cursor-pointer bg-neutral-800 hover:bg-neutral-700"
//                   : "cursor-not-allowed select-none bg-gray-400"
//                   }`}
//               >
//                 <ShoppingCart className="h-5 w-5 lg:h-6 lg:w-6" aria-hidden="true" />
//               </button>

//               <button
//                 type="button"
//                 onClick={handleBuyNow}
//                 disabled={!available || buying}
//                 className={`flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-white transition-colors lg:px-4 lg:py-3 lg:text-base ${FOCUS} ${available
//                   ? "cursor-pointer bg-[#814DE5] hover:bg-[#6C34D8] disabled:opacity-70"
//                   : "cursor-not-allowed select-none bg-gray-400"
//                   }`}
//               >
//                 <ShoppingBag className="h-5 w-5 lg:h-6 lg:w-6" aria-hidden="true" />
//                 {buying ? "Processing…" : "Buy now"}
//               </button>
//             </div>

//             <div className="mb-5 mt-5 flex items-center gap-2 rounded-xl p-3 bg-[#1d1d1d]">
//               <div className="rounded border border-purple-600 px-2 py-0.5 text-xs font-medium text-purple-600 dark:text-purple-400 lg:text-sm">
//                 Keyzoo
//               </div>
//               <p className="text-xs font-medium lg:text-sm">Explore Our Platform</p>
//             </div>

//             <div className="mt-3 grid grid-cols-3">
//               {TRUST_BADGES.map((b) => (
//                 <HoverCard key={b.id} title={b.hint}>
//                   <div
//                     className={`flex items-center justify-start gap-2 px-3 py-2 bg-[#1e1e1e] lg:py-3 ${b.radius}`}
//                   >
//                     <SpriteIcon id={b.id} className={b.iconClass} fill={b.id !== "verified-filled"} />
//                     <span className="text-xs lg:text-xs">{b.label}</span>
//                   </div>
//                 </HoverCard>
//               ))}
//             </div>
//           </aside>
//         </div>

//         {product.var_title && editions.length > 0 && (
//           <EditionPicker
//             editions={editions}
//             currentTitle={product.var_title}
//             symbol={symbol}
//             onSelect={goTo}
//             onPrefetch={prefetch}
//           />
//         )}

//         {gallery.length > 0 && (
//           <div className={`${CARD} ${SECTION} p-3 lg:p-4`}>
//             <LazyMount minHeight={250}>
//               <ProductGallery images={gallery} title={product.title} />
//             </LazyMount>
//           </div>
//         )}

//         {product.notice && (
//           <div
//             role="note"
//             className={`${CARD} ${SECTION} p-3 text-sm font-semibold text-orange-600 dark:text-orange-500 lg:p-4 lg:text-base xl:text-lg`}
//           >
//             {product.notice}
//           </div>
//         )}

//         <ProductDescription product={product} />
//         <SystemRequirements product={product} />
//         <OtherDetails product={product} />
//       </div>

//       {/* Mobile / tablet purchase bar (the buy box is visible from lg up) */}
//       <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] dark:border-[#2a2a2a] dark:bg-[#111] lg:hidden">
//         <div className="mx-auto flex max-w-[1500px] items-center gap-3">
//           <div className="min-w-0">
//             <p className="font-bold text-gray-900 dark:text-white">
//               {symbol} {formatPrice(salePrice)}
//             </p>
//             {discountPercent > 0 && (
//               <p className="text-xs text-gray-500 line-through dark:text-white/60">
//                 {symbol} {formatPrice(price)}
//               </p>
//             )}
//           </div>

//           <button
//             type="button"
//             onClick={handleAddToCart}
//             disabled={!available}
//             className={`ml-auto flex-1 rounded-lg py-3 font-semibold text-white ${FOCUS} ${available ? "bg-[#814DE5] active:bg-[#6C34D8]" : "cursor-not-allowed bg-gray-400"
//               }`}
//           >
//             {available ? "Add to cart" : "Sold out"}
//           </button>
//         </div>
//       </div>
//     </>
//   );
// }




import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Head from "next/head";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { Onest } from "next/font/google";
import { useDispatch } from "react-redux";
import { toast } from "sonner";
import useCurrency from "@/hook/useCurrency";
import { addToCart } from "@/store/cartSlice";
import { bestOffer, getFacts, getLanguages, getMedia, getOffers, getReviews, isRestricted, toNumber } from "@/lib/productData";
import ProductBreadcrumbs from "@/components/product-v2/ProductBreadcrumbs";
import ProductGallery from "@/components/product-v2/ProductGallery";
import ProductHeader, { MobileFacts } from "@/components/product-v2/ProductHeader";
import EditionSelector from "@/components/product-v2/EditionSelector";
import RegionSelector from "@/components/product-v2/RegionSelector";
import RegionConfirm from "@/components/product-v2/RegionConfirm";
import PurchaseCard, { StickyBuyBar } from "@/components/product-v2/PurchaseCard";
import SellerOffers from "@/components/product-v2/SellerOffers";
import ProductDescription from "@/components/product-v2/ProductDescription";
import ProductSpecifications from "@/components/product-v2/ProductSpecifications";
import ActivationGuide from "@/components/product-v2/ActivationGuide";
import SystemRequirements from "@/components/product-v2/SystemRequirements";

// Below the fold: split into separate chunks, still server rendered for SEO
const ProductReviews = dynamic(() => import("@/components/product-v2/ProductReviews"));
const RelatedProducts = dynamic(() => import("@/components/product-v2/RelatedProducts"));

const onest = Onest({ subsets: ["latin"], display: "swap" });

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://keyzoo.com").replace(/\/$/, "");
const FALLBACK_IMAGE = "/keyzoo-fallback.png";

const slimVariation = (v) => ({
  slug: v.slug ?? null,
  region: v.region ?? null,
  var_title: v.var_title ?? null,
  available: Boolean(v.available),
  price: v.price ?? null,
  discountPrice: v.discountPrice ?? null,
});

const slimRelated = (p) => ({
  ...slimVariation(p),
  title: p.title ?? null,
  image: p.image ?? null,
  platform: p.platform ?? null,
});

export async function getServerSideProps({ params, res }) {
  const response = await fetch(`${API_URL}/products/${encodeURIComponent(params.slug)}`, {
    signal: AbortSignal.timeout(8000),
  });

  if (response.status === 404) return { notFound: true };
  // other failures are real errors, so search engines don't drop the page
  if (!response.ok) throw new Error(`Product API request failed with status ${response.status}`);

  const { data } = await response.json();
  if (!data?.product) return { notFound: true };

  res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");

  return {
    props: {
      product: data.product,
      variations: (data.variations || []).map(slimVariation),
      // optional: these sections appear once your API sends the data
      offers: data.offers ?? null,
      reviews: data.reviews ?? null,
      reviewSummary: data.reviewSummary ?? null,
      related: (data.related || []).map(slimRelated),
    },
  };
}

const sameEdition = (a, b) => (a.var_title ?? null) === (b.var_title ?? null);
const plainText = (md) => String(md ?? "").replace(/[#*_`>[\]()]/g, "").replace(/\s+/g, " ").trim();

function ProductView({ product, variations, offers: rawOffers, reviews, reviewSummary, related }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const { symbol } = useCurrency();

  const offers = useMemo(() => getOffers(rawOffers, product), [rawOffers, product]);
  const best = bestOffer(offers);
  const [offerId, setOfferId] = useState(best.id);
  const offer = offers.find((o) => o.id === offerId) ?? best;
  const available = Boolean(product.available) && offer.available;

  const facts = useMemo(() => getFacts(product), [product]);
  const languages = useMemo(() => getLanguages(product), [product]);
  const media = useMemo(() => getMedia(product), [product]);
  const reviewData = useMemo(() => getReviews(reviews, reviewSummary), [reviews, reviewSummary]);
  const restricted = isRestricted(product.region);

  const score = toNumber(product.rating);
  const rating = reviewData ?? (score > 0 && score <= 5 ? { average: score, count: null } : null);

  /* ---- variations ---------------------------------------------------------- */

  const variants = useMemo(() => [product, ...variations], [product, variations]);

  const editions = useMemo(() => {
    const byTitle = new Map();
    for (const v of variants) {
      if (!v.var_title || v.region?.toLowerCase() !== product.region?.toLowerCase()) continue;
      if (!byTitle.has(v.var_title)) byTitle.set(v.var_title, v);
    }
    return [...byTitle.values()];
  }, [variants, product.region]);

  const regionOptions = useMemo(() => {
    const regions = [...new Set(variants.map((v) => v.region).filter(Boolean))];
    return regions.map((region) => {
      const matches = variants.filter((v) => v.region?.toLowerCase() === region.toLowerCase() && sameEdition(v, product));
      const target = matches.find((v) => v.available) ?? matches[0];
      return { region, slug: target?.slug ?? null, disabled: !target };
    });
  }, [variants, product]);

  const [busy, setBusy] = useState(false);
  const goTo = useCallback(async (slug) => {
    setBusy(true);
    try {
      await router.push(`/product/${slug}`, undefined, { scroll: false });
    } catch {
      toast.error("Couldn't load that option. Please try again.");
    } finally {
      setBusy(false);
    }
  }, [router]);
  const prefetch = useCallback((slug) => router.prefetch(`/product/${slug}`), [router]);

  /* ---- cart ---------------------------------------------------------------- */

  const [buying, setBuying] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [pending, setPending] = useState(null); // { type, offer } waiting on region confirmation

  const addOffer = (o) =>
    dispatch(
      addToCart({
        id: product._id ?? product.id,
        type: product.type,
        title: product.title,
        item_type_game: product.item_type,
        price: o.sale,
        region: product.region,
        image: product.image || FALLBACK_IMAGE,
        // only sent for marketplace offers; checkout must price by offerId
        ...(o.id !== "default" && { offerId: o.id, sellerId: o.sellerId }),
      })
    );

  const run = async (type, o) => {
    if (type === "add") {
      addOffer(o);
      toast.success("Added to cart!");
      return;
    }
    if (buying) return;
    setBuying(true);
    addOffer(o);
    try {
      await router.push("/checkout");
    } finally {
      setBuying(false);
    }
  };

  const purchase = (type, o = offer) => {
    if (!product.available || !o.available) return;
    if (restricted && !confirmed) return setPending({ type, offer: o });
    run(type, o);
  };

  /* ---- sticky bar ---------------------------------------------------------- */

  const card = useRef(null);
  const [passedCard, setPassedCard] = useState(false);
  useEffect(() => {
    const el = card.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setPassedCard(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* ---- SEO ----------------------------------------------------------------- */

  const seo = product.seo || {};
  const metaTitle = seo.metaTitle || product.title;
  const metaDescription = seo.metaDescription || plainText(product.description).slice(0, 160);
  const canonical = seo.canonicalURL || `${SITE_URL}/product/${product.slug}`;
  const ogImage = seo.metaImage?.url || product.image || "";

  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: metaDescription || product.title,
    image: ogImage ? [ogImage] : [],
    sku: product.slug,
    brand: { "@type": "Brand", name: product.platform || "Keyzoo" },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: String(best.sale),
      availability: product.available && best.available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: canonical,
    },
  }).replace(/</g, "\\u003c");

  return (
    <>
      <Head>
        <title>{metaTitle}</title>
        <meta name="description" content={metaDescription} />
        {seo.keywords && <meta name="keywords" content={seo.keywords} />}
        <meta name="robots" content={seo.metaRobots || "index,follow"} />
        <link rel="canonical" href={canonical} />
        <meta property="og:title" content={metaTitle} />
        <meta property="og:description" content={metaDescription} />
        <meta property="og:type" content="product" />
        <meta property="og:url" content={canonical} />
        {ogImage && <meta property="og:image" content={ogImage} />}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={metaTitle} />
        <meta name="twitter:description" content={metaDescription} />
        {ogImage && <meta name="twitter:image" content={ogImage} />}
        <script key="product-jsonld" type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      </Head>

      <div className={`${onest.className} text-white`}>
      <div className="min-h-screen bg-[#111015] px-4 pb-28 pt-4 lg:px-6 lg:pt-6">
        <div className="mx-auto max-w-[1360px]">
          <ProductBreadcrumbs product={product} />

          {/* phones: hero, buy rail, details. Desktop: rail sticks on the right */}
          <div className="grid grid-cols-1 gap-6 py-5 lg:grid-cols-[minmax(0,1fr)_320px] lg:grid-rows-[auto_1fr] xl:grid-cols-[minmax(0,1fr)_400px]">
            <div className="min-w-0 space-y-4 lg:col-start-1 lg:row-start-1">
              <div className="flex gap-4">
                <ProductGallery media={media} title={product.title} />
                <ProductHeader product={product} rating={rating} restricted={restricted} available={available} />
              </div>
              <MobileFacts product={product} restricted={restricted} />
            </div>

            <aside aria-label="Purchase" className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
              {/* header height + 16px gap; scrolls by itself if the screen is too short for it */}
              <div className="lg:sticky lg:top-[calc(var(--header-height,108px)+16px)] lg:max-h-[calc(100vh-var(--header-height,108px)-32px)] lg:overflow-y-auto">
                <PurchaseCard
                  ref={card}
                  offer={offer}
                  symbol={symbol}
                  plusPrice={offer.id === best.id ? product.plusprice : null}
                  stockStatus={product.stock_stetus ?? product.stock_status}
                  available={available}
                  buying={buying}
                  busy={busy}
                  onAdd={() => purchase("add")}
                  onBuy={() => purchase("buy")}
                />
              </div>
            </aside>

            <div className="min-w-0 space-y-8 lg:col-start-1 lg:row-start-2">
              <div className="space-y-4">
                <RegionSelector current={product.region} options={regionOptions} variants={variants} symbol={symbol} restricted={restricted} onSelect={goTo} />
                <EditionSelector editions={editions} current={product.var_title} symbol={symbol} onSelect={goTo} onPrefetch={prefetch} />
              </div>
              <SellerOffers offers={offers} selectedId={offer.id} bestId={best.id} symbol={symbol} onSelect={(o) => setOfferId(o.id)} onAdd={(o) => purchase("add", o)} />
              <ProductDescription product={product} />
              <ProductSpecifications product={product} facts={facts} languages={languages} />
              <div>
                <ActivationGuide product={product} restricted={restricted} />
                <SystemRequirements product={product} />
                <ProductReviews data={reviewData} writeHref={product.reviewUrl} />
                <RelatedProducts products={related} symbol={symbol} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <StickyBuyBar show={passedCard} title={product.title} offer={offer} symbol={symbol} available={available} buying={buying} onAdd={() => purchase("add")} onBuy={() => purchase("buy")} />

      <RegionConfirm
        open={Boolean(pending)}
        region={product.region}
        onCancel={() => setPending(null)}
        onConfirm={() => {
          const next = pending;
          setPending(null);
          setConfirmed(true);
          run(next.type, next.offer);
        }}
      />
      </div>
    </>
  );
}

// keyed by slug so gallery, offer and confirmation state reset between variations
export default function ProductPage(props) {
  return <ProductView key={props.product.slug} {...props} />;
}