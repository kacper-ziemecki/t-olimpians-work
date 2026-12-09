// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Trening Stefana (trening) - X OIG, zawody drużynowe, etap III

    Obserwacje:
    1. Liczymy sumy prefiksowe (+ to +1, - to -1). Podsłowo ma tyle samo plusów co minusów
       <=> sumy prefiksowe na jego końcach są równe.
    2. Zachłannie od lewej: tniemy w pierwszym miejscu, w którym kończy się dobre podsłowo
       zaczynające się za ostatnim cięciem (bieżąca suma już wystąpiła od tego cięcia).
       Najwcześniejszy możliwy koniec nigdy nie psuje dalszego wyboru (argument wymiany).
    3. Po cięciu pamiętamy tylko bieżącą sumę prefiksową.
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
    set<int> widziane = {0}; // sumy prefiksowe od ostatniego cięcia
    int p = 0, wynik = 0;
    for(char c : s){
        p += (c == '+' ? 1 : -1);
        if(widziane.count(p)){ // tu kończy się dobre podsłowo - tniemy
            wynik++;
            widziane = {p};
        }
        else widziane.insert(p);
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
