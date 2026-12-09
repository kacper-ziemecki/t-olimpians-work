// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Klasy (kla) - III OIG, etap I

    Obserwacje:
    1. Numeracja to zwykła spirala od narożnika. Wzór liczymy w układzie kanonicznym:
       start w lewym górnym rogu (r = 0, c = 0), ruch w prawo, skręty w prawo.
       Warstwa k = min(r, c, n-1-r, n-1-c) zaczyna się od liczby 4k(n-k) + 1, a w warstwie
       (bok m = n - 2k) liczymy pozycję kolejno: górny wiersz, prawa kolumna, dolny wiersz,
       lewa kolumna.
    2. Prawdziwy układ sprowadzamy do kanonicznego: współrzędne względem środka (podwojone,
       żeby były całkowite) obracamy tak, aby zadany kierunek przeszedł na "wschód", a przy
       skrętach w lewo dodatkowo odbijamy (lustro zamienia lewo na prawo).
    3. Nie trzymamy całego kwadratu (do 25 * 10^6 pól) - liczymy tylko pola wycinka.
    Złożoność: O(rozmiar wycinka).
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

int n, kierunek; // kierunek: 0 - wschód, 1 - północ, 2 - zachód, 3 - południe
bool lewo;

long long numer(int x, int y){
    int U = 2 * x - (n + 1), V = 2 * y - (n + 1), X, Y; // współrzędne względem środka (x2)
    if(kierunek == 0){ X = U; Y = V; }        // obrót, po którym kierunek startu to wschód
    else if(kierunek == 1){ X = V; Y = -U; }
    else if(kierunek == 2){ X = -U; Y = -V; }
    else{ X = -V; Y = U; }
    if(lewo) Y = -Y;                          // lustro: skręty w lewo -> w prawo
    long long c = (X + n - 1) / 2, r = (n - 1 - Y) / 2;
    long long k = min(min(r, c), min(n - 1 - r, n - 1 - c)), m = n - 2 * k, off;
    if(r == k) off = c - k;                                // górny wiersz warstwy
    else if(c == n - 1 - k) off = (m - 1) + (r - k);       // prawa kolumna
    else if(r == n - 1 - k) off = 2 * (m - 1) + (n - 1 - k - c); // dolny wiersz
    else off = 3 * (m - 1) + (n - 1 - k - r);              // lewa kolumna
    return 4 * k * (n - k) + off + 1;
}

void solve(){
    string kier, skret;
    int x1, x2, y1, y2;
    cin >> n >> kier >> skret >> x1 >> x2 >> y1 >> y2;
    kierunek = (kier == "WSCHOD" ? 0 : kier == "POLNOC" ? 1 : kier == "ZACHOD" ? 2 : 3);
    lewo = (skret == "LEWO");
    string out;
    for(int y = y2; y >= y1; y--){ // od północy na południe
        for(int x = x1; x <= x2; x++){ out += to_string(numer(x, y)); out += (x < x2 ? ' ' : '\n'); }
        if(out.size() > (1 << 20)){ cout << out; out.clear(); }
    }
    cout << out;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
