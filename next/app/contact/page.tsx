import { Metadata } from "next"
import { ContactForm } from "@/components/forms/contact-form"
import { Mail, Phone, MapPin, Clock } from "lucide-react"

export const metadata: Metadata = {
  title: "Contact",
  description: "Contactez l'Agence HDS pour discuter de votre projet web. Devis gratuit, reponse rapide. Basee a Aix-en-Provence, nous intervenons dans toute la France.",
}

const contactInfo = [
  {
    icon: Mail,
    label: "Email",
    value: "contact@agencehds.fr",
    href: "mailto:contact@agencehds.fr",
  },
  {
    icon: Phone,
    label: "Telephone",
    value: "+33 6 24 63 30 54",
    href: "tel:+33624633054",
  },
  {
    icon: MapPin,
    label: "Adresse",
    value: "Gardanne, 13120, France",
  },
  {
    icon: Clock,
    label: "Horaires",
    value: "Lun - Ven : 9h - 18h",
  },
]

export default function ContactPage() {
  return (
    <div className="pt-32 pb-20">
      {/* Hero */}
      <section className="container mx-auto px-4 mb-16">
        <div className="max-w-4xl">
          <span className="text-primary text-sm font-semibold uppercase tracking-wider">
            CONTACT
          </span>
          <h1 className="mt-4 text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight">
            Parlons de Votre <span className="text-gradient">Projet</span>
          </h1>
          <p className="mt-6 text-xl text-gray-400 max-w-2xl">
            Une question ? Un projet ? N&apos;hesitez pas a nous contacter. Nous vous repondons sous 24h.
          </p>
        </div>
      </section>

      {/* Contact Section */}
      <section className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12">
          {/* Contact Info */}
          <div>
            <h2 className="text-2xl font-bold text-white mb-8">Nos coordonnees</h2>
            <div className="space-y-6">
              {contactInfo.map((info) => (
                <div key={info.label} className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <info.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-400 mb-1">{info.label}</p>
                    {info.href ? (
                      <a
                        href={info.href}
                        className="text-white font-medium hover:text-primary transition-colors"
                      >
                        {info.value}
                      </a>
                    ) : (
                      <p className="text-white font-medium">{info.value}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Map placeholder */}
            <div className="mt-12 rounded-2xl overflow-hidden border border-navy-light h-[300px] bg-navy-medium flex items-center justify-center">
              <div className="text-center">
                <MapPin className="w-12 h-12 text-primary mx-auto mb-4" />
                <p className="text-gray-400">Aix-en-Provence & environs</p>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-navy-medium border border-navy-light rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-white mb-6">Envoyez-nous un message</h2>
            <ContactForm />
          </div>
        </div>
      </section>
    </div>
  )
}
