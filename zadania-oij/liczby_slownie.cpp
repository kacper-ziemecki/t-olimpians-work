// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Liczby słownie (slo) - XV OIJ, I etap

    Obserwacje:
    1. Każda liczba 1..10^9 ma dokładnie jeden poprawny zapis słowny: grupy trzycyfrowe
       (miliardy, miliony, tysiące, jedności), każda grupa jako [setki] [nastki | dziesiątki] [jedności],
       a po grupie odpowiednia forma: 1 -> tysiac, końcówka 2..4 (ale nie 12..14) -> tysiace, inaczej tysiecy
       (tak samo milion/miliony/milionow, miliard/miliardy/miliardow). Zgodnie z treścią przed słowem
       tysiac/milion/miliard zawsze stoi liczba (np. "jeden tysiac").
    2. Najpierw "luźno" liczymy wartość: sumujemy wartości słów w bieżącej grupie, a słowo-mnożnik
       mnoży grupę i dodaje do wyniku. Nieznane słowo -> NIE.
    3. Napis jest poprawny wtedy i tylko wtedy, gdy jest DOKŁADNIE poprawnym zapisem otrzymanej
       wartości - generujemy zapis tej wartości i porównujemy słowo po słowie.
       Wartość 0 lub większa od 10^9 -> NIE.
    Złożoność: O(długość napisu).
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

const vector<string> JED = {"", "jeden", "dwa", "trzy", "cztery", "piec", "szesc", "siedem", "osiem", "dziewiec"};
const vector<string> NAST = {"dziesiec", "jedenascie", "dwanascie", "trzynascie", "czternascie", "pietnascie",
                             "szesnascie", "siedemnascie", "osiemnascie", "dziewietnascie"};
const vector<string> DZIES = {"", "", "dwadziescia", "trzydziesci", "czterdziesci", "piecdziesiat",
                              "szescdziesiat", "siedemdziesiat", "osiemdziesiat", "dziewiecdziesiat"};
const vector<string> SETKI = {"", "sto", "dwiescie", "trzysta", "czterysta", "piecset", "szescset",
                              "siedemset", "osiemset", "dziewiecset"};
const vector<vector<string>> FORMY = {{"tysiac", "tysiace", "tysiecy"},
                                      {"milion", "miliony", "milionow"},
                                      {"miliard", "miliardy", "miliardow"}};

// dopisuje słowa liczby 1..999
void grupa(int g, vector<string> &w){
    if(g / 100) w.pb(SETKI[g / 100]);
    int r = g % 100;
    if(r >= 10 && r <= 19) w.pb(NAST[r - 10]);
    else{
        if(r / 10) w.pb(DZIES[r / 10]);
        if(r % 10) w.pb(JED[r % 10]);
    }
}

// poprawny zapis słowny liczby 1..10^9
vector<string> zapis(long long n){
    vector<string> w;
    long long mn[3] = {1000, 1000000, 1000000000};
    for(int k = 2; k >= 0; k--){
        int g = n / mn[k] % 1000;
        if(g == 0) continue;
        grupa(g, w);
        int f = (g == 1) ? 0 : (g % 10 >= 2 && g % 10 <= 4 && !(g % 100 >= 12 && g % 100 <= 14)) ? 1 : 2;
        w.pb(FORMY[k][f]);
    }
    if(n % 1000) grupa(n % 1000, w);
    return w;
}

void solve(){
    string line, s;
    getline(cin, line);
    stringstream ss(line);
    vector<string> words;
    while(ss >> s) words.pb(s);

    // wartość każdego słowa (mnożniki osobno)
    map<string, long long> val, mult;
    for(int i = 1; i <= 9; i++){ val[JED[i]] = i; val[SETKI[i]] = 100 * i; }
    for(int i = 0; i <= 9; i++) val[NAST[i]] = 10 + i;
    for(int i = 2; i <= 9; i++) val[DZIES[i]] = 10 * i;
    long long mn[3] = {1000, 1000000, 1000000000};
    for(int k = 0; k < 3; k++) for(auto &f : FORMY[k]) mult[f] = mn[k];

    long long total = 0, cur = 0;
    for(auto &x : words){
        if(val.count(x)) cur += val[x];
        else if(mult.count(x)){ total += cur * mult[x]; cur = 0; }
        else{ cout << "NIE" << endl; return; } // nieznane słowo
    }
    total += cur;
    if(total < 1 || total > 1000000000LL || zapis(total) != words){ cout << "NIE" << endl; return; }
    cout << total << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
