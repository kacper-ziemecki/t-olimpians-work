// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Dla ustalonego dolnego rzedu niech h[j] oznacza liczbe uzytkowych pol w gore od pola j. Szukamy najwiekszego prostokata w histogramie h.
// 2. Stos trzyma slupki o rosnacej wysokosci razem z miejscem, od ktorego taki slupek sie zaczyna. Gdy przychodzi nizszy slupek, wyzsze zdejmujemy i liczymy ich pola.
// 3. Kazdy slupek wchodzi i schodzi ze stosu raz, wiec calosc to O(n^2).
// 4. Danych jest 4 mln, wiec czytamy je duzymi blokami.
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

// szybkie wczytywanie
char buf[1 << 16];
int dl, gdzie;
int znak(){
    if(gdzie == dl){
        dl = fread(buf, 1, sizeof buf, stdin);
        gdzie = 0;
        if(!dl) return -1;
    }
    return buf[gdzie++];
}
int liczba(){
    int c = znak(), x = 0;
    while(c != -1 && c < '0') c = znak();
    for(; c >= '0'; c = znak()) x = 10 * x + c - '0';
    return x;
}

int h[2005], pocz[2005], wys[2005];

void solve(){
    int n = liczba(), wynik = 0;
    for(int i = 0; i < n; i++){
        int ile = 0; // rozmiar stosu
        for(int j = 0; j <= n; j++){
            // slupek o wysokosci 0 na koncu oproznia stos
            if(j < n) h[j] = liczba() ? 0 : h[j] + 1;
            int x = j < n ? h[j] : 0, start = j;
            while(ile && wys[ile - 1] >= x){
                ile--;
                start = pocz[ile];
                wynik = max(wynik, wys[ile] * (j - start));
            }
            wys[ile] = x;
            pocz[ile++] = start;
        }
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
