// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Bezbłędne sortowanie (sor) - XVIII OIJ, III etap

    Obserwacje:
    1. Kropka ma mniejszy kod niż każda cyfra, więc porównanie nazw "a.jpg" i "b.jpg" to zwykłe
       porównanie leksykograficzne zapisów dziesiętnych a i b, w którym prefiks jest mniejszy
       (np. 1 < 10 < 100 < 2).
    2. Zostawiony zbiór jest dobry <=> każda para liczb ma tę samą kolejność liczbowo i leksykograficznie.
    3. Ustawiamy liczby rosnąco i każdej przypisujemy jej miejsce w porządku leksykograficznym.
       Dobry zbiór to podciąg rosnący tych miejsc, więc szukamy najdłuższego podciągu rosnącego (LIS)
       w O(N log N), pamiętając poprzedników, żeby odtworzyć odpowiedź.
    Złożoność: O(N log N).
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

typedef long long ll;

void solve(){
    int n;
    cin >> n;
    vector<ll> a(n);
    for(auto &x : a) cin >> x;
    sort(a.begin(), a.end()); // porządek liczbowy

    vector<string> s(n);
    for(int i = 0; i < n; i++) s[i] = to_string(a[i]);
    vector<int> idx(n);
    iota(idx.begin(), idx.end(), 0);
    sort(idx.begin(), idx.end(), [&](int i, int j){ return s[i] < s[j]; }); // porządek nazw plików (obs. 1)
    vector<int> lex(n); // lex[i] = miejsce a[i] w porządku leksykograficznym
    for(int r = 0; r < n; r++) lex[idx[r]] = r;

    // LIS: konVal[p] = najmniejszy możliwy koniec podciągu długości p + 1, konIdx[p] = jego indeks
    vector<int> konVal, konIdx, poprz(n, -1);
    for(int i = 0; i < n; i++){
        int p = lower_bound(konVal.begin(), konVal.end(), lex[i]) - konVal.begin();
        if(p == (int)konVal.size()){
            konVal.pb(lex[i]);
            konIdx.pb(i);
        } else {
            konVal[p] = lex[i];
            konIdx[p] = i;
        }
        poprz[i] = (p > 0 ? konIdx[p - 1] : -1);
    }

    int R = konVal.size();
    cout << R << endl;
    vector<ll> wynik;
    for(int i = konIdx[R - 1]; i != -1; i = poprz[i]) wynik.pb(a[i]);
    for(int i = 0; i < R; i++) cout << wynik[i] << " \n"[i == R - 1];
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
