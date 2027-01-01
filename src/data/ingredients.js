// What the label checker knows. `names` are label spellings; `like` catches families.
// `tags` drive the rules in lib/label.js. `helps` uses the concern values in concerns.js.
const I = (names, what, tags = '', helps = '', like) => ({ names: names.split('|'), what, tags: tags ? tags.split(' ') : [], helps: helps ? helps.split(' ') : [], like });

export const INGREDIENTS = [
  // Medicines and banned substances. These come first so nothing else can claim them.
  I('Mercury|Calomel|Mercurous chloride|Mercuric iodide|Ammoniated mercury|Mercurio', 'A toxic metal. It has no place in a skin product.', 'mercury', '', /\bmercur(y|ic|ous|io)\b|calomel/i),
  I('Hydroquinone', 'A skin-lightening medicine.', 'hydroquinone'),
  I('Corticosteroid', 'A steroid medicine that calms inflammation.', 'steroid', '', /\b(clobetas(ol|one)|betamethasone|beclomet(h)?asone|mometasone|fluocino(lone|nide)|triamcinolone|hydrocortisone|desonide|desoximetasone|halobetasol|fluticasone|dexamethasone|methylprednisolone)\b/i),
  I('Tretinoin|Retinoic acid', 'A strong vitamin A medicine for acne.', 'retinoid medicine', 'acne'),
  I('Adapalene|Tazarotene', 'A vitamin A medicine for acne.', 'retinoid medicine', 'acne'),
  I('Benzoyl peroxide', 'Fights the bacteria involved in acne. Bleaches fabric.', 'bpo', 'acne'),
  I('Clindamycin|Clindamycin phosphate', 'An antibiotic for acne.', 'medicine', 'acne'),
  I('Ketoconazole', 'An antifungal used for dandruff.', 'medicine', 'scalp'),

  // Actives
  I('Retinol|Retinal|Retinaldehyde|Hydroxypinacolone retinoate', 'A form of vitamin A. Smooths texture over months.', 'retinoid', 'texture acne', /\bretin(ol|al|yl)\b/i),
  I('Glycolic acid', 'An acid that loosens dull surface cells.', 'aha', 'texture uneven-tone'),
  I('Lactic acid', 'A milder surface acid that also holds water.', 'aha', 'texture uneven-tone'),
  I('Mandelic acid', 'A slower, gentler surface acid.', 'aha', 'texture uneven-tone'),
  I('Malic acid|Tartaric acid', 'A fruit acid, often used to support others.', 'aha'),
  I('Salicylic acid|Betaine salicylate|Capryloyl salicylic acid', 'An oil-soluble acid that clears inside pores.', 'bha', 'acne pores scalp'),
  I('Gluconolactone|Lactobionic acid', 'A gentle acid that also holds water.', 'pha', 'texture'),
  I('Azelaic acid|Potassium azeloyl diglycinate', 'Used for breakouts, redness and marks.', '', 'acne redness acne-marks pigmentation'),
  I('Ascorbic acid|L-ascorbic acid', 'Vitamin C. Works best fresh: dark orange means it has gone off.', 'vitc', 'uneven-tone dark-spots'),
  I('Sodium ascorbyl phosphate|Magnesium ascorbyl phosphate|Ascorbyl glucoside|3-O-Ethyl ascorbic acid|Ethyl ascorbic acid|Ascorbyl tetraisopalmitate|Tetrahexyldecyl ascorbate', 'A steadier form of vitamin C.', '', 'uneven-tone dark-spots'),
  I('Niacinamide|Nicotinamide', 'Vitamin B3. Steadies oil, tone and the skin barrier.', 'niacinamide', 'acne acne-marks pigmentation dark-spots uneven-tone pores'),
  I('Tranexamic acid', 'Used for stubborn pigmentation.', '', 'pigmentation dark-spots'),
  I('Alpha-arbutin|Arbutin', 'A tone-evening ingredient related to hydroquinone.', '', 'pigmentation dark-spots'),
  I('Kojic acid|Kojic dipalmitate', 'Evens tone. Can irritate.', '', 'pigmentation dark-spots'),
  I('Glycyrrhiza glabra root extract|Licorice root extract|Dipotassium glycyrrhizate', 'From liquorice root. Calms and evens.', '', 'redness uneven-tone'),
  I('Zinc PCA', 'Helps steady surface oil.', '', 'acne pores'),
  I('Sulfur|Sulphur', 'Dries oil and breakouts.', 'drying', 'acne'),
  I('Zinc pyrithione|Piroctone olamine|Climbazole', 'An anti-dandruff ingredient.', '', 'scalp'),
  I('Bakuchiol', 'A plant ingredient sold as a gentler alternative to retinol.', '', 'texture'),
  I('Caffeine', 'Briefly tightens the look of puffiness.'),

  // Barrier and water
  I('Ceramide NP|Ceramide AP|Ceramide EOP|Ceramide NS|Ceramide NG', 'A fat your skin barrier is built from.', 'ceramide', 'dryness sensitivity redness', /\bceramides?\b/i),
  I('Cholesterol|Phytosphingosine', 'Works with ceramides in the skin barrier.', '', 'dryness'),
  I('Squalane', 'A light oil that softens without feeling greasy.', 'squalane', 'dryness hair-dry'),
  I('Hyaluronic acid|Sodium hyaluronate|Hydrolyzed hyaluronic acid|Sodium acetylated hyaluronate', 'Holds water at the surface.', '', 'dryness', /hyaluron/i),
  I('Glycerin|Glycerine|Glycerol', 'Draws water in. One of the best-proven moisturisers.', '', 'dryness'),
  I('Panthenol|D-panthenol|Dexpanthenol', 'Provitamin B5. Soothes and softens.', '', 'dryness sensitivity hair-dry'),
  I('Urea', 'Holds water and softens rough skin.', '', 'dryness texture'),
  I('Betaine|Sodium PCA|Trehalose|Sorbitol|Allantoin|Propanediol|Butylene glycol|Pentylene glycol|Propylene glycol|Dipropylene glycol|Caprylyl glycol|1,2-hexanediol|Hexylene glycol', 'Holds water or helps the formula spread.'),
  I('Petrolatum|Mineral oil|Paraffinum liquidum', 'Seals water in.', '', 'dryness'),
  I('Centella asiatica extract|Madecassoside|Asiaticoside|Madecassic acid|Asiatic acid', 'From gotu kola. Used to calm.', '', 'redness sensitivity'),
  I('Avena sativa kernel extract|Colloidal oatmeal|Avena sativa kernel flour', 'Oat. Calms dry, itchy skin.', '', 'dryness sensitivity'),
  I('Aloe barbadensis leaf juice|Aloe barbadensis leaf extract|Aloe vera', 'Cooling and light.', '', 'sensitivity'),
  I('Bisabolol', 'A calming ingredient found in chamomile.', '', 'sensitivity redness'),
  I('Tocopherol|Tocopheryl acetate', 'Vitamin E. Protects the oils in the formula.'),
  I('Palmitoyl tripeptide-1|Palmitoyl tetrapeptide-7|Acetyl hexapeptide-8|Copper tripeptide-1|Palmitoyl pentapeptide-4', 'Short protein fragments that condition skin or hair.', 'peptide', 'texture hair-damage', /peptide/i),
  I('Hydrolyzed keratin|Hydrolyzed wheat protein|Hydrolyzed silk', 'Protein that coats and smooths hair.', '', 'hair-damage'),
  I('Rosmarinus officinalis leaf oil|Rosmarinus officinalis leaf extract|Rosemary leaf oil', 'Rosemary. Popular in scalp care.', 'rosemary', 'hair-fall', /rosmarinus|rosemary/i),
  I('Lanolin|Lanolin alcohol|Beeswax|Cera alba', 'An animal wax that seals and softens. Some people are allergic to lanolin.', '', 'dryness'),
  I('Argania spinosa kernel oil|Cocos nucifera oil|Simmondsia chinensis seed oil|Prunus amygdalus dulcis oil|Helianthus annuus seed oil|Butyrospermum parkii butter|Ricinus communis seed oil|Shea butter|Jojoba oil|Coconut oil|Castor oil', 'A plant oil or butter that softens.', '', 'hair-dry'),

  // Sun filters
  I('Zinc oxide|Titanium dioxide', 'A mineral sun filter.', 'sun', 'pigmentation'),
  I('Avobenzone|Butyl methoxydibenzoylmethane|Octocrylene|Ethylhexyl methoxycinnamate|Ethylhexyl salicylate|Homosalate|Ethylhexyl triazone|Diethylamino hydroxybenzoyl hexyl benzoate|Bis-ethylhexyloxyphenol methoxyphenyl triazine|Methylene bis-benzotriazolyl tetramethylbutylphenol|Drometrizole trisiloxane|Terephthalylidene dicamphor sulfonic acid|Benzophenone-3|Oxybenzone|Octinoxate|Octisalate', 'A sun filter.', 'sun', 'pigmentation'),

  // Fragrance
  I('Parfum|Fragrance|Perfume|Aroma', 'A blend of scents. The label does not have to say which.', 'fragrance', '', /\b(parfum|perfume|fragrance)\b/i),
  I('Linalool|Limonene|Citronellol|Geraniol|Citral|Eugenol|Isoeugenol|Coumarin|Farnesol|Benzyl alcohol|Benzyl benzoate|Benzyl salicylate|Benzyl cinnamate|Cinnamal|Cinnamyl alcohol|Hexyl cinnamal|Amyl cinnamal|Hydroxycitronellal|Alpha-isomethyl ionone|Anise alcohol|Evernia prunastri extract|Evernia furfuracea extract', 'A scent ingredient that some people are allergic to.', 'fragrance allergen'),
  I('Lavandula angustifolia oil|Citrus limon peel oil|Citrus aurantium dulcis peel oil|Melaleuca alternifolia leaf oil|Mentha piperita oil|Eucalyptus globulus leaf oil|Cananga odorata flower oil|Pelargonium graveolens oil|Citrus bergamia peel oil|Santalum album oil|Tea tree oil|Lavender oil|Peppermint oil|Lemon oil|Essential oil', 'A fragrant plant oil.', 'essential-oil fragrance', '', /\bessential oils?\b|\b(lavandula|citrus|melaleuca|mentha|eucalyptus|cananga|pelargonium)\b.*\boil\b/i),

  // The working parts of a formula
  I('Alcohol denat|Alcohol denatured|Denatured alcohol|Ethanol|Ethyl alcohol|Isopropyl alcohol|SD alcohol 40|Alcohol', 'Makes a product light and quick to dry. Can sting or dry the skin.', 'drying'),
  I('Cetyl alcohol|Cetearyl alcohol|Stearyl alcohol|Behenyl alcohol|Myristyl alcohol', 'A waxy, softening alcohol. It is not the drying kind.'),
  I('Sodium lauryl sulfate|Sodium lauryl sulphate|SLS', 'A strong cleanser that can strip and irritate.', 'harsh'),
  I('Sodium laureth sulfate|Sodium laureth sulphate|Ammonium lauryl sulfate', 'A foaming cleanser.'),
  I('Cocamidopropyl betaine|Decyl glucoside|Coco-glucoside|Lauryl glucoside|Sodium cocoyl isethionate|Sodium lauroyl sarcosinate|Sodium methyl cocoyl taurate|Disodium cocoamphodiacetate|Sodium cocoyl glutamate', 'A milder cleanser.'),
  I('Menthol|Camphor', 'Feels cooling. Can irritate reactive skin.', 'harsh'),
  I('Methylisothiazolinone|Methylchloroisothiazolinone', 'A preservative and a well-known cause of contact allergy.', 'preservative-allergen'),
  I('Phenoxyethanol|Ethylhexylglycerin|Sodium benzoate|Potassium sorbate|Chlorphenesin|Methylparaben|Propylparaben|Ethylparaben|Benzoic acid|Dehydroacetic acid|DMDM hydantoin|Imidazolidinyl urea|Hydroxyacetophenone', 'Keeps the product free of germs.'),
  I('Water|Aqua|Eau|Purified water|Aqua water|Demineralised water|Rosa damascena flower water', 'The base of most products.'),
  I('Dimethicone|Cyclopentasiloxane|Cyclohexasiloxane|Dimethiconol|Amodimethicone|Dimethicone crosspolymer|Phenyl trimethicone', 'A silicone. Gives slip and a smooth finish.', '', '', /(methicone|siloxane)\b/i),
  I('Caprylic/capric triglyceride|Isopropyl myristate|Isopropyl palmitate|C12-15 alkyl benzoate|Ethylhexyl palmitate|Isononyl isononanoate|Coco-caprylate|Dicaprylyl carbonate|Cetyl palmitate|Dicaprylyl ether', 'Softens and carries the formula.'),
  I('Glyceryl stearate|PEG-100 stearate|Polysorbate 20|Polysorbate 60|Polysorbate 80|Stearic acid|Palmitic acid|Ceteareth-20|Ceteareth-25|Sorbitan stearate|Sorbitan oleate|Lecithin|Hydrogenated lecithin|PEG-40 hydrogenated castor oil|Cetearyl glucoside|Glyceryl stearate SE|Laureth-7|Laureth-23', 'Holds oil and water together.', '', '', /^(peg|ppg|ceteareth|steareth|laureth|polysorbate)[- ]?\d+/i),
  I('Carbomer|Xanthan gum|Acrylates/C10-30 alkyl acrylate crosspolymer|Hydroxyethylcellulose|Cellulose gum|Hydroxypropyl methylcellulose|Ammonium acryloyldimethyltaurate/VP copolymer|Sodium polyacrylate|Polyacrylamide|Acrylates copolymer|Guar hydroxypropyltrimonium chloride|Sodium acrylates copolymer', 'Thickens or smooths the texture.', '', '', /\b(cross|co)polymer\b/i),
  I('Disodium EDTA|Tetrasodium EDTA|Citric acid|Sodium citrate|Sodium hydroxide|Triethanolamine|Tromethamine|Sodium chloride|Potassium hydroxide|Trisodium ethylenediamine disuccinate|Sodium phytate|BHT|Aminomethyl propanol', 'Keeps the formula stable or at the right pH.'),
  I('Behentrimonium chloride|Behentrimonium methosulfate|Cetrimonium chloride|Stearamidopropyl dimethylamine|Polyquaternium-10|Polyquaternium-7', 'Conditions and detangles hair.', '', 'hair-dry', /^polyquaternium/i),
  I('Mica|Silica|Iron oxides|Talc|Kaolin|Tin oxide|CI 77891|CI 77491|CI 77492|CI 77499|Bentonite', 'A mineral or colour that changes the finish.', '', '', /^c\.?i\.? ?\d{5}/i),
];

export const SAMPLE_LABEL = 'Ingredients: Aqua, Glycolic Acid, Niacinamide, Glycerin, Propanediol, Sodium Hyaluronate, Cetearyl Alcohol, Panthenol, Centella Asiatica Extract, Parfum, Linalool, Phenoxyethanol';
