// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. W torze na zmiane stoja bloki niskie i wysokie. Na niskie bierzemy mniejsza polowe wysokosci, na wysokie wieksza.
// 2. Jesli kazda wysokosc wystepuje co najwyzej n / 2 razy (w dol), tor da sie ulozyc: rowne bloki z obu polow ustawiamy na przeciwnych koncach.
// 3. Jesli jakas wysokosc wystepuje wiecej razy, to uda sie tylko dla nieparzystego n i dokladnie (n + 1) / 2 wystapien.
// 4. Wtedy zajmuje ona co drugie miejsce, wiec musi byc najmniejsza albo najwieksza.
// 5. Kandydata na taka wysokosc znajduje glosowanie wiekszosciowe w O(n).
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

char buf[1 << 16];
size_t ile_b = 0, poz_b = 0;

char znak(){ // szybkie wczytywanie, danych moze byc bardzo duzo
    if(poz_b == ile_b){
        ile_b = fread(buf, 1, sizeof buf, stdin);
        poz_b = 0;
        if(!ile_b) return 0;
    }
    return buf[poz_b++];
}

int liczba(){
    char c = znak();
    while(c && c < '0') c = znak();
    int x = 0;
    for(; c >= '0'; c = znak()) x = x * 10 + c - '0';
    return x;
}

int h[1000005];

void solve(){
    int d = liczba();
    while(d--){
        int n = liczba(), kand = 0, glosy = 0;
        for(int i = 0; i < n; i++){
            h[i] = liczba();
            if(!glosy) kand = h[i];
            glosy += h[i] == kand ? 1 : -1;
        }
        int ile = 0;
        bool mniejsze = false, wieksze = false;
        for(int i = 0; i < n; i++){
            ile += h[i] == kand;
            mniejsze |= h[i] < kand;
            wieksze |= h[i] > kand;
        }
        bool ok = ile <= n / 2 || (n % 2 && ile == (n + 1) / 2 && !(mniejsze && wieksze));
        cout << (ok ? "TAK" : "NIE") << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
