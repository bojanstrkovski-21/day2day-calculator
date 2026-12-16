Од папката на проектот пушти ја вака доколку немаш дадено дозвола "ExecutionPolicy" за покревање на ps1 скрипти:
```pwsh
powershell -ExecutionPolicy Bypass -File .\push-github.ps1
```
Ако сакаш својата комит порака да не ја пишуваш после покренување на командата за push тогаш напишја командата вака:
```pwsh
powershell -ExecutionPolicy Bypass -File .\push-github.ps1 "Часови по година за М4"
```
За да првериш дали имаш дозвола "ExecutionPolicy" за покревање на ps1 скрипти покренија следнава команда:
```pwsh
Get-ExecutionPolicy -List
```
оваа команда ги покажува правилата за секое ниво како:
 ```pwsh
        Scope    ExecutionPolicy
-------------    ---------------
MachinePolicy       Undefined
   UserPolicy       Undefined
      Process    RemoteSigned
  CurrentUser    RemoteSigned
 LocalMachine    RemoteSigned
 ```
Доколку видиш CurrentUser RemoteSigned и LocalMachine и Process RemoteSigned ја имаш потребната дозвола
Доколку CurrentUser и LocalMachine и Process веќе се RemoteSigned локалните .ps1 скрипти можат да се пуштаат.
MachinePolicy и UserPolicy ги чита PowerShell од групната политика, односно од регистарот, тие стојат над LocalMachine и CurrentUser 
и не ти требаатбидејќи овие две нивоа само заклучуваат правило што после не се менува со Set-ExecutionPolicy.

За да се додаде ExecutionPolicy на потребните правила за покренување на пс1 скрипти теба да се покрената следните команди:

1. Во обичен PowerShell, за тековниот корисник и само за овој прозорец:

```pwsh
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned -Force
Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned -Force
```
`Process` трае само додека тој прозорец е отворен.

2. PowerShell мора да биде отворен како администратор за LocalMachine и важи за сите корисници:

```pwsh
Set-ExecutionPolicy -Scope LocalMachine -ExecutionPolicy RemoteSigned -Force
```

Доколку имаш дозвола за покренување тоа значи дека локалната .ps1 скрипта како push-github.ps1 може да се покрени директно. 
Не ти треба ExecutionPolicy Bypass.

Тогаш од папката на проектот покрени:

```pwsh
.\push-github.ps1
```

Ако Windows ја блокира затоа што фајлот е означен како преземен од интернет, еднаш пушти го ова, па повторно скриптата:

```pwsh
Unblock-File .\push-github.ps1
```