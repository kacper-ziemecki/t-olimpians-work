// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Przełączniki (przelaczniki) - IX OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Każdą spójną składową przewodów możemy przełączyć niezależnie (całą naraz), więc stan docelowy
       jest osiągalny <=> w każdej składowej xor (stan domyślny, stan docelowy) jest stały, czyli
       dla każdego przewodu (a, b) zachodzi: d_a xor [a <= k] = d_b xor [b <= k].
    2. Przewód łączy różne stany domyślne, więc dokładnie jeden z a, b ma być <= k:
       min(a, b) <= k < max(a, b). Dla przewodu o równych stanach byłoby odwrotnie.
    3. Zliczamy na tablicy różnicowej, dla ilu przewodów dane k jest dobre, i liczymy k = 1..n
       spełniające wszystkie p warunków.
    Złożoność: O(n + p).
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

void solve(){
    int n, p;
    string d;
    cin >> n >> p >> d;
    vector<int> roz(n + 2, 0); // tablica różnicowa po k = 0..n
    auto dodaj = [&](int l, int r){ if(l <= r){ roz[l]++; roz[r + 1]--; } };
    for(int i = 0; i < p; i++){
        int a, b;
        cin >> a >> b;
        if(a > b) swap(a, b);
        if(d[a - 1] != d[b - 1]) dodaj(a, b - 1);       // dokładnie jeden z nich włączony
        else { dodaj(0, a - 1); dodaj(b, n); }          // oba włączone albo oba wyłączone
    }
    int wynik = 0, akt = 0;
    for(int k = 0; k <= n; k++){
        akt += roz[k];
        if(k >= 1 && akt == p) wynik++;
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
