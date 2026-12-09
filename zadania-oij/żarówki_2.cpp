// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Żarówki (zarowki) - IX OIG, zawody drużynowe, etap III

    Obserwacje:
    1. Stan żarówki k zmieniają tylko operacje o numerach będących dzielnikami k, a każdą operację
       opłaca się wykonać co najwyżej raz (dwukrotne wykonanie nic nie zmienia).
    2. Idziemy po k = 1..n: operacje dla mniejszych numerów są już ustalone, więc jeśli żarówka k
       świeci, musimy wykonać operację k (przełączając wszystkie wielokrotności k).
    3. Rozwiązanie jest jednoznaczne, więc liczba wykonanych operacji jest minimalna.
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
    string s;
    cin >> n >> s;
    int wynik = 0;
    for(int k = 1; k <= n; k++){
        if(s[k - 1] == '1'){ // żarówka k świeci - tylko operacja k może ją jeszcze zgasić
            wynik++;
            for(int m = k; m <= n; m += k) s[m - 1] ^= 1;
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
