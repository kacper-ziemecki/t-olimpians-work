// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Tygrysy (tyg) - V OIG, etap III

    Obserwacje:
    1. W grupie wystarczy sprawdzać każdego tygrysa z najmniejszym tygrysem m grupy:
       grupa jest bezpieczna, gdy m * k_i > r_i dla każdego jej tygrysa i.
    2. Każdy wybieg wyznacza jego najmniejszy tygrys ("kotwica"). Tygrys i może trafić do
       wybiegu, którego kotwica ma rozmiar z przedziału (r_i / k_i, r_i].
    3. Szukamy najmniejszej liczby punktów (rozmiarów kotwic) przebijających wszystkie
       przedziały - klasyczny zachłanny wybór: po posortowaniu po r_i bierzemy prawy koniec
       r_i, gdy ostatnio wybrany punkt p nie spełnia p * k_i > r_i. Prawy koniec to rozmiar
       samego tygrysa i, więc taka kotwica istnieje.
    Złożoność: O(n log n).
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
    int n;
    cin >> n;
    vector<pair<long long, long long>> t(n); // (rozmiar, k)
    for(auto &[r, k] : t) cin >> r >> k;
    sort(t.begin(), t.end());
    long long p = 0; // rozmiar ostatniej kotwicy (0 - brak)
    int wynik = 0;
    for(auto &[r, k] : t){
        if(p * k > r) continue; // tygrys mieści się w wybiegu z kotwicą p
        p = r; wynik++;         // nowy wybieg z najmniejszym tygrysem r
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
