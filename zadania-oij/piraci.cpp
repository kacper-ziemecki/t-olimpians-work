// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Piraci (arr) - XIX OIJ, II etap

    Obserwacje:
    1. Miejsce skarbu nie zależy od kolejności kroków, tylko od tego, ile razy poszliśmy
       w każdą stronę.
    2. Skarb leży (P - L) mil na wschód i (G - D) mil na północ od statku, gdzie P, L, G, D
       to liczby tych liter w instrukcji.
    3. Każdy krok zmienia jedną współrzędną o 1, więc powrót ma co najmniej |P - L| + |G - D|
       kroków. Tyle wystarczy: najpierw idziemy w poziomie w stronę statku, potem w pionie.
    Złożoność: O(długość instrukcji).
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
    string s;
    cin >> s;
    int wschod = 0, polnoc = 0; // położenie skarbu względem statku
    for(char c : s){
        if(c == 'P') wschod++;
        else if(c == 'L') wschod--;
        else if(c == 'G') polnoc++;
        else polnoc--; // 'D'
    }
    // Wracamy: w poziomie w przeciwną stronę, potem w pionie w przeciwną stronę.
    if(wschod > 0){
        for(int i = 0; i < wschod; i++) cout << 'L';
    }
    else{
        for(int i = 0; i < -wschod; i++) cout << 'P';
    }
    if(polnoc > 0){
        for(int i = 0; i < polnoc; i++) cout << 'D';
    }
    else{
        for(int i = 0; i < -polnoc; i++) cout << 'G';
    }
    cout << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
