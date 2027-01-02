// Shared by the phone field in the browser and the server, so both always agree.

const OTHER_COUNTRIES =
  "20 Egypt|27 South Africa|30 Greece|31 Netherlands|32 Belgium|33 France|34 Spain|36 Hungary|39 Italy|40 Romania|41 Switzerland|43 Austria|44 United Kingdom|45 Denmark|46 Sweden|47 Norway|48 Poland|49 Germany|51 Peru|52 Mexico|53 Cuba|54 Argentina|55 Brazil|56 Chile|57 Colombia|58 Venezuela|60 Malaysia|61 Australia|62 Indonesia|63 Philippines|64 New Zealand|65 Singapore|66 Thailand|7 Russia and Kazakhstan|81 Japan|82 South Korea|84 Vietnam|86 China|90 Turkey|92 Pakistan|93 Afghanistan|94 Sri Lanka|95 Myanmar|98 Iran|" +
  "211 South Sudan|212 Morocco|213 Algeria|216 Tunisia|218 Libya|220 Gambia|221 Senegal|222 Mauritania|223 Mali|224 Guinea|225 Ivory Coast|226 Burkina Faso|227 Niger|228 Togo|229 Benin|230 Mauritius|231 Liberia|232 Sierra Leone|233 Ghana|234 Nigeria|235 Chad|236 Central African Republic|237 Cameroon|238 Cape Verde|239 Sao Tome and Principe|240 Equatorial Guinea|241 Gabon|242 Congo|243 DR Congo|244 Angola|245 Guinea-Bissau|248 Seychelles|249 Sudan|250 Rwanda|251 Ethiopia|252 Somalia|253 Djibouti|254 Kenya|255 Tanzania|256 Uganda|257 Burundi|258 Mozambique|260 Zambia|261 Madagascar|262 Reunion and Mayotte|263 Zimbabwe|264 Namibia|265 Malawi|266 Lesotho|267 Botswana|268 Eswatini|269 Comoros|291 Eritrea|297 Aruba|298 Faroe Islands|299 Greenland|" +
  "350 Gibraltar|351 Portugal|352 Luxembourg|353 Ireland|354 Iceland|355 Albania|356 Malta|357 Cyprus|358 Finland|359 Bulgaria|370 Lithuania|371 Latvia|372 Estonia|373 Moldova|374 Armenia|375 Belarus|376 Andorra|377 Monaco|378 San Marino|380 Ukraine|381 Serbia|382 Montenegro|383 Kosovo|385 Croatia|386 Slovenia|387 Bosnia and Herzegovina|389 North Macedonia|420 Czechia|421 Slovakia|423 Liechtenstein|" +
  "501 Belize|502 Guatemala|503 El Salvador|504 Honduras|505 Nicaragua|506 Costa Rica|507 Panama|509 Haiti|590 Guadeloupe|591 Bolivia|592 Guyana|593 Ecuador|594 French Guiana|595 Paraguay|596 Martinique|597 Suriname|598 Uruguay|599 Curacao|670 Timor-Leste|673 Brunei|674 Nauru|675 Papua New Guinea|676 Tonga|677 Solomon Islands|678 Vanuatu|679 Fiji|680 Palau|685 Samoa|686 Kiribati|687 New Caledonia|689 French Polynesia|691 Micronesia|692 Marshall Islands|" +
  "852 Hong Kong|853 Macau|855 Cambodia|856 Laos|880 Bangladesh|886 Taiwan|960 Maldives|961 Lebanon|962 Jordan|963 Syria|964 Iraq|965 Kuwait|966 Saudi Arabia|967 Yemen|968 Oman|970 Palestine|971 United Arab Emirates|972 Israel|973 Bahrain|974 Qatar|975 Bhutan|976 Mongolia|977 Nepal|992 Tajikistan|993 Turkmenistan|994 Azerbaijan|995 Georgia (the country)|996 Kyrgyzstan|998 Uzbekistan";

/** The most used first, then the rest by name. Each code is listed once, so it can stand for its countries. */
export const COUNTRY_CODES: { code: string; name: string }[] = [
  { code: "1", name: "United States, Canada and Caribbean" },
  { code: "91", name: "India" },
  ...OTHER_COUNTRIES.split("|")
    .map((entry) => ({ code: entry.slice(0, entry.indexOf(" ")), name: entry.slice(entry.indexOf(" ") + 1) }))
    .sort((a, b) => (a.name < b.name ? -1 : 1)),
];

const CODES = new Set(COUNTRY_CODES.map((country) => country.code));

/** Countries whose numbers keep their first 0 when called from abroad. */
const KEEPS_ZERO = new Set(["39", "225", "229", "242", "378"]);

/**
 * Every area code in use under +1, from Google's phone number data (libphonenumber-js 1.13.19, January 2027).
 * A new one is added most years. If a real number is refused, add its area code here.
 */
const AREA_CODES = new Set(
  (
    "201 202 203 204 205 206 207 208 209 210 212 213 214 215 216 217 218 219 220 223 224 225 226 227 228 229 231 234 235 236 239 240 242 246 248 249 250 251 252 253 254 256 257 260 262 263 264 267 268 269 270 272 273 274 276 279 281 283 284 289 " +
    "301 302 303 304 305 306 307 308 309 310 312 313 314 315 316 317 318 319 320 321 323 324 325 326 327 329 330 331 332 334 336 337 339 340 341 343 345 346 347 350 351 352 353 354 360 361 363 364 365 367 368 369 380 382 385 386 " +
    "401 402 403 404 405 406 407 408 409 410 412 413 414 415 416 417 418 419 423 424 425 428 430 431 432 434 435 437 438 440 441 442 443 445 447 448 450 458 463 464 468 469 470 472 473 474 475 478 479 480 484 " +
    "500 501 502 503 504 505 506 507 508 509 510 512 513 514 515 516 517 518 519 520 521 522 523 524 525 526 527 528 529 530 531 532 533 534 539 540 541 544 548 551 557 559 561 562 563 564 566 567 570 571 572 573 574 575 577 579 580 581 582 584 585 586 587 588 " +
    "600 601 602 603 604 605 606 607 608 609 610 612 613 614 615 616 617 618 619 620 622 623 626 628 629 630 631 633 636 639 640 641 645 646 647 649 650 651 656 657 658 659 660 661 662 664 667 669 670 671 672 678 680 681 682 683 684 686 689 " +
    "701 702 703 704 705 706 707 708 709 712 713 714 715 716 717 718 719 720 721 724 725 726 727 728 730 731 732 734 737 738 740 742 743 747 748 753 754 757 758 760 762 763 765 767 769 770 771 772 773 774 775 778 779 780 781 782 784 785 786 787 " +
    "800 801 802 803 804 805 806 807 808 809 810 812 813 814 815 816 817 818 819 820 821 825 826 828 829 830 831 832 833 835 838 839 840 843 844 845 847 848 849 850 854 855 856 857 858 859 860 862 863 864 865 866 867 868 869 870 872 873 876 877 878 879 888 " +
    "900 901 902 903 904 905 906 907 908 909 910 912 913 914 915 916 917 918 919 920 925 928 929 930 931 934 936 937 938 939 940 941 942 943 945 947 948 949 951 952 954 956 959 970 971 972 973 975 978 979 980 983 984 985 986 989"
  ).split(" "),
);

/** Splits a number into its country code and the rest. Numbers saved without a code are from the US. */
export function splitPhone(phone: string): { code: string; local: string } {
  const value = phone.trim();
  // No country code is the start of another, so the first match is the only one.
  const match = /^\+\s*(\d{1,3})/.exec(value);
  const code = match && [1, 2, 3].map((length) => match[1].slice(0, length)).find((start) => CODES.has(start));
  if (!code) return { code: "1", local: value };
  return { code, local: value.replace(/^\+\s*/, "").slice(code.length).trim() };
}

/** The number in the form we save, such as "+1 (404) 555-0123" or "+91 98765 43210". Null if it is not valid. */
export function toPhone(code: string, local: string): string | null {
  if (!CODES.has(code) || !/^[\d\s().-]+$/.test(local)) return null;
  const digits = local.replace(/\D/g, "");
  if (code === "1") {
    // Neither the area code nor the next part starts with 0 or 1.
    const match = /^1?([2-9]\d{2})([2-9]\d{2})(\d{4})$/.exec(digits);
    // A number from another country often has 10 digits too, but rarely a real area code.
    return match && AREA_CODES.has(match[1]) ? `+1 (${match[1]}) ${match[2]}-${match[3]}` : null;
  }
  if (code === "91") {
    const match = /^(?:0|91)?([2-9]\d{4})(\d{5})$/.exec(digits);
    return match && `+91 ${match[1]} ${match[2]}`;
  }
  const number = KEEPS_ZERO.has(code) ? digits : digits.replace(/^0/, "");
  return number.length >= 6 && number.length + code.length <= 15 ? `+${code} ${number}` : null;
}

export function phoneProblem(code: string): string {
  if (code === "1") return "Please enter a valid US or Canadian number with area code. For another country, change the +1 first.";
  if (code === "91") return "Please enter a 10-digit phone number.";
  return `Please enter a valid phone number for +${code}.`;
}

/** A link that calls the number, with its own country code. */
export function telHref(phone: string): string {
  const { code, local } = splitPhone(phone);
  const digits = local.replace(/\D/g, "");
  return `tel:+${code}${code === "1" ? digits.slice(-10) : digits}`;
}
