// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Podzielność kontratakuje (pod) - XVIII OIJ, III etap

    Obserwacje:
    1. Pierwsza liczba wejścia to dzielnik K (2..20), druga linia to cyfry w wiaderku.
    2. Wśród dowolnych K liczb jest niepusty podzbiór o sumie podzielnej przez K (sumy prefiksowe
       mod K + zasada szufladkowa), więc zostawiamy co najwyżej K - 1 <= 19 cyfr.
    3. Liczy się tylko, ile cyfr każdego rodzaju zostawiamy. Zer (i cyfr d z d mod K = 0) nie wolno
       zostawić nigdy - same tworzą złą sumę.
    4. DFS po liczbach cyfr 1, 2, ..., 9 z maską reszt, które dają niepuste podzbiory. Dołożenie cyfry
       o reszcie s: nowa = stara | {s} | (stara + s) - przesunięcie cykliczne maski o s.
       Gdy w masce pojawi się reszta 0, przerywamy (każdy nadzbiór też będzie zły).
    5. Multizbiorów do 19 cyfr z 9 rodzajów jest najwyżej C(28, 9) ~ 7 * 10^6, a "dobrych" dużo mniej,
       więc przeszukiwanie jest szybkie.
    Złożoność: O(liczba cyfr + liczba dobrych multizbiorów).
*/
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

int K, PELNA;                               // dzielnik i maska wszystkich K reszt
int dost[10], ile[10], najIle[10], best = 0; // dostępne / aktualnie wzięte / najlepszy wybór

// maska reszt niepustych podzbiorów po dołożeniu cyfry o reszcie s (s <= 9, więc brak przepełnienia)
int dodaj(int mask, int s){
    int przes = ((mask << s) | (mask >> (K - s))) & PELNA; // stare sumy + s
    return mask | (1 << s) | przes;
}

void dfs(int d, int rozmiar, int mask){
    if(d == 10){
        if(rozmiar > best){
            best = rozmiar;
            copy(ile, ile + 10, najIle);
        }
        return;
    }
    dfs(d + 1, rozmiar, mask); // nie bierzemy cyfry d
    if(d % K == 0) return;     // cyfra d sama dzieli się przez K
    for(int c = 1; c <= dost[d]; c++){
        mask = dodaj(mask, d % K);
        if(mask & 1) break;    // powstał podzbiór o sumie podzielnej przez K
        ile[d] = c;
        dfs(d + 1, rozmiar + c, mask);
    }
    ile[d] = 0;
}

void solve(){
    string s;
    cin >> K >> s;
    PELNA = (1 << K) - 1;
    for(char c : s) dost[c - '0']++;
    dfs(1, 0, 0); // zer nigdy nie bierzemy (obs. 3)

    cout << best << endl;
    for(int d = 1; d <= 9; d++) cout << string(najIle[d], char('0' + d));
    cout << endl; // przy best = 0 drugi wiersz jest pusty
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
