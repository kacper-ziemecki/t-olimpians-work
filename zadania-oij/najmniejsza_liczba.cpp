// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Najmniejsza liczba (lic) - XV OIJ, I etap

    Obserwacje:
    1. Liczba trzycyfrowa jest tym mniejsza, im mniejsza jest jej pierwsza cyfra, potem druga, potem trzecia.
    2. Pierwsza cyfra nie może być zerem, więc bierzemy najmniejszą NIEZEROWĄ cyfrę
       (istnieje, bo co najmniej jedna cyfra jest dodatnia).
    3. Pozostałe dwie cyfry wypisujemy rosnąco.
    Złożoność: O(1).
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
    int d[3];
    cin >> d[0] >> d[1] >> d[2];
    sort(d, d + 3);
    int i = 0;
    while(d[i] == 0) i++; // najmniejsza niezerowa cyfra idzie na początek
    cout << d[i];
    for(int j = 0; j < 3; j++)
        if(j != i) cout << d[j]; // reszta rosnąco
    cout << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
