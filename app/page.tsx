import Image from 'next/image';
import FileUpload from '@/components/FileUpload';

export default function Home() {
  return (
    <main className="flex-1 flex flex-col justify-center p-8">
      <div className="max-w-md space-y-6">
        <div>
          <Image
            src="/logo-dark.png"
            alt="DuoBrainy"
            width={280}
            height={70}
            className="dark:hidden"
            priority
          />
          <Image
            src="/logo-light.png"
            alt="DuoBrainy"
            width={280}
            height={70}
            className="hidden dark:block"
            priority
          />
          <p className="mt-3 text-gray-500 dark:text-gray-400">
            Psychologische Muster-Analyse deiner WhatsApp Chats
          </p>
        </div>

        <FileUpload />

        <div className="text-xs text-gray-400 dark:text-gray-600 space-y-1">
          <p>Daten werden nur lokal im Browser verarbeitet.</p>
          <p>
            Für die KI-Analyse werden Chat-Ausschnitte an die Claude API
            gesendet.
          </p>
        </div>
      </div>
    </main>
  );
}
