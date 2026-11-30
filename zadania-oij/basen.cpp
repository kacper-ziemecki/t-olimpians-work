// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Basen (bas) - XIV OIJ, I etap

    Obserwacje:
    1. Bajtek zawraca tylko na końcach basenu, więc odczyty z jednej długości tworzą ciąg monotoniczny:
       niemalejący (długości nieparzyste, od brzegu startowego) albo nierosnący (długości parzyste).
       Długość basenu nie ma znaczenia (wystarczy, że jest >= max P).
    2. Szukamy więc najmniejszej liczby kawałków, na które da się pociąć ciąg odczytów tak, by kolejne
       kawałki były na przemian niemalejące i nierosnące, zaczynając od niemalejącego.
    3. Zachłannie: każdy kawałek wydłużamy, jak długo się da. Po k kawałkach zachłan pokrywa
       co najmniej tak długi prefiks jak dowolny inny podział, więc jest optymalny.
    Złożoność: O(N).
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
    vector<int> p(n);
    for(int &x : p) cin >> x;
    int ans = 1;
    bool up = true; // kierunek bieżącej długości
    for(int i = 1; i < n; i++){
        bool ok = up ? p[i] >= p[i - 1] : p[i] <= p[i - 1];
        if(!ok){ ans++; up = !up; } // zawracamy na końcu basenu
    }
    cout << ans << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
