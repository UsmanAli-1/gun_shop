// Brand settings — change the name, contact details and navigation here.
export default defineAppConfig({
  brand: {
    name: 'Salaar Traders',
    short: 'Salaar',
    tagline: 'Arms & ammunition you can trust.',
    email: 'support@salaartraders.example',
    phone: '+92 300 000 0000',
    hours: 'Mon–Sat, 10am–7pm',
    freeShippingOver: 300,
    currency: 'PKR',
    socials: [
      { label: 'Instagram', href: 'https://instagram.com' },
      { label: 'YouTube', href: 'https://youtube.com' },
      { label: 'Facebook', href: 'https://facebook.com' },
      { label: 'X', href: 'https://x.com' },
    ],
    firearmNotice:
      'Firearms are sold only against a valid arms licence and CNIC verification, and are handed over at the shop or through a licensed dealer, as local law requires.',
  },
})
