// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Sklep (skl) - I OIG, etap III

    Obserwacje:
    1. Trzeba zsumować ilości dla każdego numeru produktu i wypisać produkty w kolejności
       pierwszego wystąpienia.
    2. Przy N <= 10^6 i 32 MB nie używamy mapy haszującej - sortujemy indeksy po parze
       (numer produktu, pozycja). W każdej grupie równych numerów pierwszy indeks to
       pierwsze wystąpienie; tam zapisujemy sumę grupy (mieści się w int).
    3. Na koniec przechodzimy po wejściu w oryginalnej kolejności i wypisujemy tylko
       pierwsze wystąpienia.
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

void solve(){
    int n;
    cin >> n;
    vector<int> A(n), K(n);
    for(int i = 0; i < n; i++) cin >> A[i] >> K[i];
    vector<int> id(n);
    iota(id.begin(), id.end(), 0);
    sort(id.begin(), id.end(), [&](int a, int b){
        return A[a] != A[b] ? A[a] < A[b] : a < b;
    });
    vector<char> pierwszy(n, 0);
    int P = 0;
    for(int i = 0; i < n; ){
        int j = i, suma = 0;
        while(j < n && A[id[j]] == A[id[i]]) suma += K[id[j++]];
        K[id[i]] = suma; // suma grupy na pozycji pierwszego wystąpienia
        pierwszy[id[i]] = 1;
        P++;
        i = j;
    }
    cout << P << endl;
    for(int i = 0; i < n; i++)
        if(pierwszy[i]) cout << A[i] << ' ' << K[i] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
